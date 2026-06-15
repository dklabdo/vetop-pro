import { asArray, request, unwrapData } from './http'
import { sanitizeText } from './validation'

function normalizePetPayload(values = {}) {
  return {
    name: sanitizeText(values.name),
    species: sanitizeText(values.species),
    breed: sanitizeText(values.breed),
    gender: sanitizeText(values.gender),
    color: sanitizeText(values.color),
    age: values.age === '' || values.age === undefined ? undefined : Number(values.age),
    description: sanitizeText(values.description),
    isNeutered: Boolean(values.isNeutered),
    isVaccinated: Boolean(values.isVaccinated),
  }
}

export async function addPet(values) {
  const payload = await request('/pets', {
    method: 'POST',
    body: normalizePetPayload(values),
  })
  return unwrapData(payload)
}

export async function getAllPets() {
  const payload = await request('/pets/all')
  return asArray(payload)
}

export async function getUserPets(id) {
  const payload = await request(`/users/${id}`)
  return asArray(payload.pets)
}

export async function updatePet(petId, values) {
  const payload = await request(`/pets/${petId}`, {
    method: 'PATCH',
    body: normalizePetPayload(values),
  })
  return unwrapData(payload)
}

export async function deletePet(petId) {
  const payload = await request(`/pets/${petId}`, { method: 'DELETE' })
  return unwrapData(payload)
}

