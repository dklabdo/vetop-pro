import { request, unwrapData } from './http'
import { clearSession, decodeJwtPayload, saveSession } from './session'
import { normalizeEmail, normalizeRegisterPayload, sanitizeText } from './validation'

function extractToken(payload) {
  const data = unwrapData(payload)
  const direct = [
    payload?.token,
    payload?.access_token,
    payload?.jwt,
    data?.token,
    data?.access_token,
    data?.jwt,
    payload?.data?.token,
    payload?.data?.accessToken,
  ].find(Boolean)
  return typeof direct === 'string' ? direct : ''
}

function inferUser(payload, token) {
  const data = unwrapData(payload)
  const nested = data?.user || payload?.user || payload?.data?.user || data?.profile || payload?.profile
  if (nested && typeof nested === 'object') return nested

  const jwt = decodeJwtPayload(token)
  if (!jwt) return null
  return {
    id: jwt.sub || jwt.id || '',
    email: jwt.email || '',
    role: jwt.role || 'user',
  }
}

export async function login({ email, password }) {
  const payload = await request('/auth/login', {
    method: 'POST',
    auth: false,
    body: { email: normalizeEmail(email), password },
  })
  console.log(payload);
  
  const token = extractToken(payload)
  if (!token) {
    throw new Error('Login succeeded but no auth token was returned by the API.')
  }

  const user = inferUser(payload, token)
  const session = { token, user }
  saveSession(session)
  return session
}

export async function register(values) {
  const payload = await request('/auth/register', {
    method: 'POST',
    auth: false,
    body: normalizeRegisterPayload(values),
  })
  return unwrapData(payload)
}

export async function forgotPassword(email) {
  const payload = await request('/auth/forgot-password', {
    method: 'POST',
    auth: false,
    body: { email: normalizeEmail(email) },
  })
  return unwrapData(payload)
}

export async function resetPassword({ token, newPassword }) {
  const payload = await request('/auth/reset-password', {
    method: 'POST',
    auth: false,
    body: {
      token: sanitizeText(token),
      newPassword,
    },
  })
  return unwrapData(payload)
}

export function logout() {
  clearSession()
}

