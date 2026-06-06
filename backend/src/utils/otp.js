import crypto from 'crypto'

const OTP_LENGTH = 6
const OTP_EXPIRE_MS = 5 * 60 * 1000 // 5 minutes
const MAX_VERIFY_ATTEMPTS = 5

export const OTP_EXPIRE_MS_EXPORT = OTP_EXPIRE_MS
export const OTP_EXPIRE_MINUTES = 5
export const MAX_VERIFY_ATTEMPTS_EXPORT = MAX_VERIFY_ATTEMPTS

export const generateOtp = () => {
  const max = 10 ** OTP_LENGTH
  const num = crypto.randomInt(0, max)
  return String(num).padStart(OTP_LENGTH, '0')
}

const getOtpSecret = () =>
  process.env.OTP_SECRET || process.env.JWT_SECRET || 'otp-fallback-change-me'

export const hashOtp = (otp, email) =>
  crypto.createHmac('sha256', getOtpSecret()).update(`${email}:${otp}`).digest('hex')

export const verifyOtpHash = (otp, email, hash) => {
  if (!hash || typeof hash !== 'string') return false
  const expected = hashOtp(otp, email)
  if (expected.length !== hash.length) return false
  try {
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(hash))
  } catch {
    return false
  }
}

export const getOtpExpiry = () => new Date(Date.now() + OTP_EXPIRE_MS)
