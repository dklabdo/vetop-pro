import { asArray, request, unwrapData } from './http'
import { normalizeEmail, sanitizeText } from './validation'

export async function addVet({ fullName, email, password }) {
  const payload = await request('/veterinaires/', {
    method: 'POST',
    body: {
      fullName: sanitizeText(fullName),
      email: normalizeEmail(email),
      password,
    },
  })
  return unwrapData(payload)
}

export async function updateVetProfile(values) {
  const payload = await request('/veterinaires/profile', {
    method: 'PATCH',
    body: {
      doctors: Array.isArray(values.doctors) ? values.doctors : [],
      assistants: Array.isArray(values.assistants) ? values.assistants : [],
      isCompleted: Boolean(values.isCompleted),
      latitude: values.latitude === '' ? undefined : Number(values.latitude),
      longitude: values.longitude === '' ? undefined : Number(values.longitude),
      licenseNumber: sanitizeText(values.licenseNumber),
      clinicName: sanitizeText(values.clinicName),
      clinicAddress: sanitizeText(values.clinicAddress),
      phone: sanitizeText(values.phone),
      bio: sanitizeText(values.bio),
      yearsOfExperience:
        values.yearsOfExperience === '' ? undefined : Number(values.yearsOfExperience),
      consultationFee: sanitizeText(values.consultationFee),
      photoUrl: values.photoUrl || null,
    },
  })
  return unwrapData(payload)
}

export async function findNearVets({ lat, lon, radius }) {
  const payload = await request('/veterinaires', {
    auth: false,
    query: { lat, lon, radius },
  })
  return asArray(payload)
}

export async function getAllVetsByAdmin() {
  const payload = await request('/veterinaires/admin/all')
  return asArray(payload)
}

export async function getDashboardStats() {
  const payload = await request('/veterinaires/dashboard')
  return unwrapData(payload)
}

