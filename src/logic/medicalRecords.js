import { asArray, request, unwrapData } from './http'
import { sanitizeText } from './validation'

function normalizeMedicalRecord(values = {}) {
  return {
    bookingId: values.bookingId ? Number(values.bookingId) : undefined,
    petId: values.petId ? Number(values.petId) : undefined,
    visitReason: sanitizeText(values.visitReason),
    observations: sanitizeText(values.observations),
    doctorName: sanitizeText(values.doctorName),
    assistantName: sanitizeText(values.assistantName),
    followUp: sanitizeText(values.followUp),
    examinationMeta: values.examinationMeta || {},
  }
}

export async function getMedicalRecordsForPet(petId) {
  const payload = await request(`/medical-records/pet/${petId}`)
  return asArray(payload)
}

export async function postMedicalRecord(values) {
  const payload = await request('/medical-records', {
    method: 'POST',
    body: normalizeMedicalRecord(values),
  })
  return unwrapData(payload)
}

