import { asArray, request, unwrapData } from './http'
import { sanitizeText } from './validation'

function toAdoptionFormData(values = {}) {
  const formData = new FormData()
  if (values.photo instanceof File) formData.append('photo', values.photo)
  formData.append('petName', sanitizeText(values.petName))
  formData.append('petSpecies', sanitizeText(values.petSpecies))
  formData.append('petBreed', sanitizeText(values.petBreed))
  formData.append('petGender', sanitizeText(values.petGender))
  formData.append('petColor', sanitizeText(values.petColor))
  formData.append('petAge', values.petAge === '' ? '' : String(values.petAge))
  formData.append('isVaccinated', values.isVaccinated ? 'true' : 'false')
  formData.append('isNeutered', values.isNeutered ? 'true' : 'false')
  formData.append('aboutPet', sanitizeText(values.aboutPet))
  formData.append('contactName', sanitizeText(values.contactName))
  formData.append('contactPhone', sanitizeText(values.contactPhone))
  return formData
}

export async function addAdoptionPet(values) {
  const payload = await request('/adoptions', {
    method: 'POST',
    body: toAdoptionFormData(values),
  })
  return unwrapData(payload)
}

export async function getAllAdoptions() {
  const payload = await request('/adoptions')
  return asArray(payload)
}

export async function getMyAdoptions() {
  const payload = await request('/adoptions')
  return asArray(payload)
}

export async function changeStatusToAdopted(adoptionId) {
  const payload = await request(`/adoptions/${adoptionId}/adopted`, { method: 'PATCH' })
  return unwrapData(payload)
}

export async function cancelAdoption(adoptionId) {
  const payload = await request(`/adoptions/${adoptionId}/cancel`, { method: 'PATCH' })
  return unwrapData(payload)
}

