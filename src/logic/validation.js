const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_REGEX = /^[0-9+\s\-()]{7,20}$/
export const ACCOUNT_ROLES = ['user', 'admin', 'vet', 'store']

const trimString = value => (typeof value === 'string' ? value.trim() : value)

export const sanitizeText = value => String(value || '').replace(/\s+/g, ' ').trim()

export function normalizeEmail(email) {
  return sanitizeText(email).toLowerCase()
}

export function normalizePhone(phone) {
  return sanitizeText(phone)
}

export function isValidEmail(email) {
  return EMAIL_REGEX.test(normalizeEmail(email))
}

export function isValidPhone(phone) {
  return PHONE_REGEX.test(normalizePhone(phone))
}

export function validateLogin(values) {
  const errors = {}
  if (!sanitizeText(values.email)) errors.email = 'Email is required.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email.'
  if (!values.password) errors.password = 'Password is required.'
  else if (values.password.length < 6) errors.password = 'Password must be at least 6 characters.'
  return errors
}

export function validateRegister(values) {
  const errors = {}
  if (!sanitizeText(values.fullName)) errors.fullName = 'Full name is required.'
  if (!sanitizeText(values.email)) errors.email = 'Email is required.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email.'
  if (!values.password) errors.password = 'Password is required.'
  else if (values.password.length < 8) errors.password = 'Use at least 8 characters.'
  if (!sanitizeText(values.phoneNumber)) errors.phoneNumber = 'Phone number is required.'
  else if (!isValidPhone(values.phoneNumber)) errors.phoneNumber = 'Please enter a valid phone number.'
  const role = sanitizeText(values.role || '').toLowerCase()
  if (!role || !ACCOUNT_ROLES.includes(role)) {
    errors.role = 'Please choose a valid account type.'
  }
  return errors
}

export function validateForgotPassword(values) {
  const errors = {}
  if (!sanitizeText(values.email)) errors.email = 'Email is required.'
  else if (!isValidEmail(values.email)) errors.email = 'Please enter a valid email.'
  return errors
}

export function validateResetPassword(values) {
  const errors = {}
  if (!sanitizeText(values.token)) errors.token = 'Reset token is required.'
  if (!values.newPassword) errors.newPassword = 'New password is required.'
  else if (values.newPassword.length < 8) errors.newPassword = 'Use at least 8 characters.'
  return errors
}

export function validatePet(values) {
  const errors = {}
  if (!sanitizeText(values.name)) errors.name = 'Pet name is required.'
  if (!sanitizeText(values.species)) errors.species = 'Species is required.'
  if (!sanitizeText(values.gender)) errors.gender = 'Gender is required.'
  const age = Number(values.age)
  if (Number.isNaN(age) || age < 0) errors.age = 'Age must be a valid positive number.'
  return errors
}

export function validateMedicalRecord(values) {
  const errors = {}
  if (!values.petId) errors.petId = 'Pet ID is required.'
  if (!sanitizeText(values.visitReason)) errors.visitReason = 'Visit reason is required.'
  if (!sanitizeText(values.observations)) errors.observations = 'Observations are required.'
  return errors
}

export function validateVetProfile(values) {
  const errors = {}
  if (!sanitizeText(values.clinicName)) errors.clinicName = 'Clinic name is required.'
  if (!sanitizeText(values.licenseNumber)) errors.licenseNumber = 'License number is required.'
  if (!sanitizeText(values.phone)) errors.phone = 'Phone number is required.'
  else if (!isValidPhone(values.phone)) errors.phone = 'Please enter a valid phone number.'
  return errors
}

export function validateBooking(values) {
  const errors = {}
  if (!values.vetProfileId) errors.vetProfileId = 'Vet profile ID is required.'
  if (!sanitizeText(values.date)) errors.date = 'Date is required.'
  if (!sanitizeText(values.startTime)) errors.startTime = 'Start time is required.'
  if (!sanitizeText(values.endTime)) errors.endTime = 'End time is required.'
  if (!sanitizeText(values.reason)) errors.reason = 'Reason is required.'
  return errors
}

export function validateBlog(values) {
  const errors = {}
  if (!sanitizeText(values.title)) errors.title = 'Title is required.'
  if (!sanitizeText(values.content)) errors.content = 'Content is required.'
  return errors
}

export function validateLostFound(values) {
  const errors = {}
  if (!sanitizeText(values.type)) errors.type = 'Type is required.'
  if (!sanitizeText(values.description)) errors.description = 'Description is required.'
  if (!sanitizeText(values.contactInfo)) errors.contactInfo = 'Contact info is required.'
  return errors
}

export function normalizeRegisterPayload(values) {
  const role = sanitizeText(values.role || '').toLowerCase()
  const safeRole = ACCOUNT_ROLES.includes(role) ? role : 'user'

  return {
    fullName: sanitizeText(values.fullName),
    email: normalizeEmail(values.email),
    password: values.password,
    role: safeRole,
    phoneNumber: normalizePhone(values.phoneNumber),
    InterestedInAnimals: trimString(values.InterestedInAnimals || ''),
    PreferedSpecies: trimString(values.PreferedSpecies || ''),
    AgeRange: trimString(values.AgeRange || ''),
    Radius: values.Radius ? Number(values.Radius) : undefined,
  }
}
