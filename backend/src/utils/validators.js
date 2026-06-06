import { getEmailTypoMessage } from './emailTypo.js'

/** Strict email format (RFC-style, no spaces, valid domain) */
const EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._-]*[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'guerrillamail.com',
  '10minutemail.com',
  'yopmail.com',
  'throwaway.email',
])

export const normalizeEmail = (email) =>
  typeof email === 'string' ? email.trim().toLowerCase() : ''

export const validateEmail = (email, { checkSpelling = false } = {}) => {
  const normalized = normalizeEmail(email)

  if (!normalized) {
    return { valid: false, email: '', message: 'Email is required' }
  }

  if (normalized.length > 254) {
    return { valid: false, email: normalized, message: 'Email is too long' }
  }

  if (!EMAIL_REGEX.test(normalized)) {
    return {
      valid: false,
      email: normalized,
      message: 'Please enter a valid email address (check spelling)',
    }
  }

  const domain = normalized.split('@')[1]
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      email: normalized,
      message: 'Temporary email addresses are not allowed',
    }
  }

  if (checkSpelling) {
    const typo = getEmailTypoMessage(normalized)
    if (typo) {
      return {
        valid: false,
        email: normalized,
        message: typo.message,
        suggestion: typo.suggestion,
      }
    }
  }

  return { valid: true, email: normalized, message: '' }
}

export const validateName = (name) => {
  const trimmed = typeof name === 'string' ? name.trim() : ''

  if (!trimmed) {
    return { valid: false, name: '', message: 'Name is required' }
  }

  if (trimmed.length < 2) {
    return { valid: false, name: trimmed, message: 'Name must be at least 2 characters' }
  }

  if (trimmed.length > 80) {
    return { valid: false, name: trimmed, message: 'Name is too long' }
  }

  if (!/^[\p{L}\p{M}\s'.-]+$/u.test(trimmed)) {
    return { valid: false, name: trimmed, message: 'Name contains invalid characters' }
  }

  return { valid: true, name: trimmed, message: '' }
}

/** At least 8 chars, upper, lower, and number */
export const validatePassword = (password, { forLogin = false } = {}) => {
  if (!password || typeof password !== 'string') {
    return { valid: false, message: 'Password is required' }
  }

  if (forLogin) {
    if (password.length < 6) {
      return { valid: false, message: 'Invalid email or password' }
    }
    return { valid: true, message: '' }
  }

  if (password.length < 8) {
    return {
      valid: false,
      message: 'Password must be at least 8 characters',
    }
  }

  if (password.length > 128) {
    return { valid: false, message: 'Password is too long' }
  }

  if (!/[a-z]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include a lowercase letter',
    }
  }

  if (!/[A-Z]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include an uppercase letter',
    }
  }

  if (!/[0-9]/.test(password)) {
    return {
      valid: false,
      message: 'Password must include a number',
    }
  }

  return { valid: true, message: '' }
}
