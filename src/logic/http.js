import axios from 'axios'
import { getToken } from './session'

const API_BASE_URL = 'https://system.vetop.space'
const DEFAULT_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS || 15000)

const isObject = value => typeof value === 'object' && value !== null && !Array.isArray(value)

export class ApiError extends Error {
  constructor(message, { status = 0, payload = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.payload = payload
  }
}

function buildUrl(path, query) {
  const normalizedPath = path.startsWith('http')
    ? path
    : `${API_BASE_URL}${path.startsWith('/') ? '' : '/'}${path}`
  const url = new URL(normalizedPath)

  if (query && isObject(query)) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') return
      url.searchParams.set(key, String(value))
    })
  }

  return url.toString()
}

export function extractMessage(payload) {
  if (!payload) return ''
  if (typeof payload === 'string') return payload
  if (Array.isArray(payload)) {
    return payload
      .map(item => extractMessage(item))
      .filter(Boolean)
      .join(', ')
  }
  if (!isObject(payload)) return ''

  const candidates = [
    payload.message,
    payload.error,
    payload.detail,
    payload.reason,
    payload?.data?.message,
    payload?.data?.error,
  ]

  for (const item of candidates) {
    if (typeof item === 'string' && item.trim()) return item.trim()
  }

  return ''
}

export function unwrapData(payload) {
  if (payload === null || payload === undefined) return payload
  if (Array.isArray(payload)) return payload
  if (!isObject(payload)) return payload

  const keys = ['data', 'result', 'results', 'item', 'payload', 'response']
  for (const key of keys) {
    if (payload[key] !== undefined && payload[key] !== null) {
      return payload[key]
    }
  }

  return payload
}

export function asArray(payload) {
  const value = unwrapData(payload)
  if (Array.isArray(value)) return value
  if (!isObject(value)) return []

  const keys = [
    'items',
    'rows',
    'list',
    'records',
    'pets',
    'bookings',
    'vets',
    'blogs',
    'adoptions',
    'announcements',
    'medicalRecords',
    'users',
  ]

  for (const key of keys) {
    if (Array.isArray(value[key])) return value[key]
  }

  const firstArray = Object.values(value).find(Array.isArray)
  return firstArray || []
}

export async function request(path, options = {}) {
  const {
    method = 'GET',
    query,
    body,
    headers = {},
    auth = true,
    timeoutMs = DEFAULT_TIMEOUT_MS,
  } = options

  const url = buildUrl(path, query)
  const requestHeaders = { Accept: 'application/json', ...headers }
  const hasBody = body !== undefined && body !== null
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  if (auth) {
    const token = getToken()
    if (token) requestHeaders.Authorization = `Bearer ${token}`
  }

  // For non-FormData bodies, set Content-Type to JSON
  if (hasBody && !isFormData) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  const controller = new AbortController()

  try {
    const response = await axios({
      method,
      url,
      headers: requestHeaders,
      data: hasBody ? body : undefined,
      timeout: timeoutMs,
      signal: controller.signal,
      validateStatus: () => true, // don't throw on non-2xx so we handle errors ourselves
    })

    const payload = response.data
    if (response.status < 200 || response.status >= 300) {
      const message = extractMessage(payload) || `Request failed with status ${response.status}`

      if (
        typeof window !== 'undefined' &&
        typeof message === 'string' &&
        message.toLowerCase().includes('vet profile not found')
      ) {
        window.dispatchEvent(
          new CustomEvent('vet-profile-required', {
            detail: { message },
          })
        )
      }

      throw new ApiError(message, { status: response.status, payload })
    }

    return payload
  } catch (error) {
    if (axios.isCancel(error) || error?.code === 'ECONNABORTED') {
      throw new ApiError('Request timed out. Please try again.')
    }
    if (error instanceof ApiError) throw error
    throw new ApiError(error?.message || 'Unexpected network error')
  }
}
