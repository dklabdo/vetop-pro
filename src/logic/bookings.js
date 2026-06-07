import { asArray, request, unwrapData } from './http'
import { sanitizeText } from './validation'

function normalizeBookingPayload(values = {}) {
  return {
    vetProfileId: values.vetProfileId ? Number(values.vetProfileId) : undefined,
    date: sanitizeText(values.date),
    startTime: sanitizeText(values.startTime),
    endTime: sanitizeText(values.endTime),
    reason: sanitizeText(values.reason),
  }
}

export async function reserveVet(values) {
  const payload = await request('/bookings', {
    method: 'POST',
    body: normalizeBookingPayload(values),
  })
  return unwrapData(payload)
}

export async function getMyBookings() {
  const payload = await request('/bookings/my')
  return asArray(payload)
}

export async function getVetBookings() {
  const payload = await request('/bookings/vet')
  return asArray(payload)
}

export async function cancelBooking(bookingId) {
  const payload = await request(`/bookings/${bookingId}/cancel`, { method: 'PATCH' })
  return unwrapData(payload)
}

export async function confirmBooking(bookingId) {
  const payload = await request(`/bookings/${bookingId}/confirm`, { method: 'PATCH' })
  return unwrapData(payload)
}

export async function rejectBooking(bookingId) {
  const payload = await request(`/bookings/${bookingId}/reject`, { method: 'PATCH' })
  return unwrapData(payload)
}

export async function getUnavailableSlots({ vetProfileId, date }) {
  const payload = await request('/bookings/slots', {
    query: { vetProfileId, date },
  })
  return asArray(payload)
}

