import { asArray, request, unwrapData } from './http'
import { sanitizeText } from './validation'

export async function createAnnouncement(values) {
  const payload = await request('/lost-found', {
    method: 'POST',
    body: {
      type: sanitizeText(values.type),
      description: sanitizeText(values.description),
      petName: sanitizeText(values.petName),
      petSpecies: sanitizeText(values.petSpecies),
      petBreed: sanitizeText(values.petBreed),
      petColor: sanitizeText(values.petColor),
      lastSeenLocation: sanitizeText(values.lastSeenLocation),
      contactInfo: sanitizeText(values.contactInfo),
      reward: sanitizeText(values.reward),
      petId: values.petId ? Number(values.petId) : undefined,
    },
  })
  return unwrapData(payload)
}

export async function getAllAnnouncements() {
  const payload = await request('/lost-found')
  return asArray(payload)
}

export async function getUserAnnouncements() {
  const payload = await request('/lost-found/my')
  return asArray(payload)
}

