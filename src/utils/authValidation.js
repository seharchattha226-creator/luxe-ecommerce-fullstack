import { getEmailTypoMessage } from './emailTypo.js'

const EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/

export const normalizeEmail = (email) => email.trim().toLowerCase()

/** Returns null, a string error, or { message, suggestion } */
export const validateEmail = (email, { checkSpelling = false } = {}) => {
  const normalized = normalizeEmail(email)
  if (!normalized) return 'Email is required'
  if (!EMAIL_REGEX.test(normalized)) {
    return 'Please enter a valid email address (check spelling)'
  }
  if (checkSpelling) {
    const typo = getEmailTypoMessage(normalized)
    if (typo) return typo
  }
  return null
}

export const validateName = (name) => {
  const trimmed = name.trim()
  if (!trimmed) return 'Name is required'
  if (trimmed.length < 2) return 'Name must be at least 2 characters'
  return null
}

export const validatePassword = (password, { signup = false } = {}) => {
  if (!password) return 'Password is required'
  if (!signup) return null
  if (password.length < 8) return 'Password must be at least 8 characters'
  if (!/[a-z]/.test(password)) return 'Password must include a lowercase letter'
  if (!/[A-Z]/.test(password)) return 'Password must include an uppercase letter'
  if (!/[0-9]/.test(password)) return 'Password must include a number'
  return null
}
