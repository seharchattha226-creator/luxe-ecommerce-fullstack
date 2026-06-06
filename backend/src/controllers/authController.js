import User from '../models/User.js'
import PendingRegistration from '../models/PendingRegistration.js'
import { isDbConnected } from '../config/db.js'
import { generateToken } from '../utils/generateToken.js'
import {
  validateEmail,
  validateName,
  validatePassword,
} from '../utils/validators.js'
import {
  generateOtp,
  hashOtp,
  verifyOtpHash,
  getOtpExpiry,
  OTP_EXPIRE_MINUTES,
  MAX_VERIFY_ATTEMPTS_EXPORT,
} from '../utils/otp.js'
import { sendVerificationOtp } from '../services/emailService.js'

const OTP_RESEND_COOLDOWN_MS = 60 * 1000

const sendUserResponse = (res, user, statusCode = 200) => {
  res.status(statusCode).json({
    success: true,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      joinedAt: user.createdAt,
    },
    token: generateToken(user._id),
  })
}

const assertRegistrationInput = (body) => {
  const nameCheck = validateName(body.name)
  if (!nameCheck.valid) {
    return { error: nameCheck.message }
  }

  const emailCheck = validateEmail(body.email, { checkSpelling: true })
  if (!emailCheck.valid) {
    return { error: emailCheck.message, suggestion: emailCheck.suggestion }
  }

  const passwordCheck = validatePassword(body.password)
  if (!passwordCheck.valid) {
    return { error: passwordCheck.message }
  }

  return {
    name: nameCheck.name,
    email: emailCheck.email,
    password: body.password,
  }
}

/** POST /api/auth/register-request — send OTP; account not created yet */
export const registerRequest = async (req, res, next) => {
  try {
    if (!isDbConnected()) {
      res.status(503)
      throw new Error(
        'Database is not ready. Wait a few seconds and try again, or restart the backend.'
      )
    }

    const input = assertRegistrationInput(req.body)
    if (input.error) {
      res.status(400)
      const err = new Error(input.error)
      if (input.suggestion) err.suggestion = input.suggestion
      throw err
    }

    const { name, email, password } = input

    const exists = await User.findOne({ email })
    if (exists) {
      res.status(400)
      throw new Error('An account already exists with this email')
    }

    const otp = generateOtp()
    const otpHash = hashOtp(otp, email)
    const otpExpires = getOtpExpiry()

    await PendingRegistration.findOneAndUpdate(
      { email },
      {
        $set: {
          name,
          email,
          password,
          otpHash,
          otpExpires,
          verifyAttempts: 0,
          lastOtpSentAt: new Date(),
        },
      },
      { upsert: true, runValidators: true }
    )

    const emailResult = await sendVerificationOtp({ to: email, name, otp })

    res.status(200).json({
      success: true,
      message: emailResult.devMode
        ? 'Verification code is in the backend terminal (DEV mode)'
        : 'Verification code sent to your email',
      email,
      expiresInMinutes: OTP_EXPIRE_MINUTES,
      expiresAt: otpExpires.toISOString(),
      devMode: Boolean(emailResult.devMode),
    })
  } catch (error) {
    if (error.name === 'MongoServerError' || error.name === 'MongooseError') {
      res.status(503)
      error.message =
        'Database error. Check MongoDB connection and try again.'
    }
    next(error)
  }
}

/** POST /api/auth/resend-otp */
export const resendOtp = async (req, res, next) => {
  try {
    const emailCheck = validateEmail(req.body.email)
    if (!emailCheck.valid) {
      res.status(400)
      throw new Error(emailCheck.message)
    }

    const { email } = emailCheck

    const pending = await PendingRegistration.findOne({ email }).select(
      '+otpHash'
    )
    if (!pending) {
      res.status(400)
      throw new Error('No pending registration found. Please sign up again.')
    }

    const sinceLast = Date.now() - new Date(pending.lastOtpSentAt).getTime()
    if (sinceLast < OTP_RESEND_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil(
        (OTP_RESEND_COOLDOWN_MS - sinceLast) / 1000
      )
      res.status(429)
      const err = new Error(
        `Please wait ${retryAfterSeconds} seconds before resending`
      )
      err.retryAfterSeconds = retryAfterSeconds
      throw err
    }

    const otp = generateOtp()
    pending.otpHash = hashOtp(otp, email)
    const otpExpires = getOtpExpiry()
    pending.otpExpires = otpExpires
    pending.verifyAttempts = 0
    pending.lastOtpSentAt = new Date()
    await pending.save()

    const emailResult = await sendVerificationOtp({
      to: email,
      name: pending.name,
      otp,
    })

    res.json({
      success: true,
      message: emailResult.devMode
        ? 'New code is in the backend terminal (DEV mode)'
        : 'A new verification code has been sent',
      email,
      expiresInMinutes: OTP_EXPIRE_MINUTES,
      expiresAt: otpExpires.toISOString(),
      devMode: Boolean(emailResult.devMode),
    })
  } catch (error) {
    next(error)
  }
}

/** POST /api/auth/verify-email — confirm OTP and create account */
export const verifyEmail = async (req, res, next) => {
  try {
    const emailCheck = validateEmail(req.body.email)
    if (!emailCheck.valid) {
      res.status(400)
      throw new Error(emailCheck.message)
    }

    const { email } = emailCheck
    const otp = String(req.body.otp || '').trim()

    if (!/^\d{6}$/.test(otp)) {
      res.status(400)
      throw new Error('Please enter the 6-digit code from your email')
    }

    const pending = await PendingRegistration.findOne({ email }).select(
      '+otpHash +password'
    )

    if (!pending) {
      res.status(400)
      throw new Error('Registration expired or not found. Please sign up again.')
    }

    if (pending.verifyAttempts >= MAX_VERIFY_ATTEMPTS_EXPORT) {
      await PendingRegistration.deleteOne({ email })
      res.status(400)
      throw new Error('Too many failed attempts. Please sign up again.')
    }

    if (new Date() > pending.otpExpires) {
      await PendingRegistration.deleteOne({ email })
      res.status(400)
      throw new Error('Verification code expired. Please sign up again.')
    }

    if (!verifyOtpHash(otp, email, pending.otpHash)) {
      pending.verifyAttempts += 1
      await pending.save()
      res.status(400)
      throw new Error('Invalid verification code')
    }

    const duplicate = await User.findOne({ email })
    if (duplicate) {
      await PendingRegistration.deleteOne({ email })
      res.status(400)
      throw new Error('An account already exists with this email')
    }

    const user = await User.create({
      name: pending.name,
      email: pending.email,
      password: pending.password,
      isEmailVerified: true,
    })

    await PendingRegistration.deleteOne({ email })
    sendUserResponse(res, user, 201)
  } catch (error) {
    if (error.code === 11000) {
      res.status(400)
      return next(new Error('An account already exists with this email'))
    }
    next(error)
  }
}

/** POST /api/auth/register — disabled; use OTP flow */
export const registerUser = async (req, res, next) => {
  res.status(400)
  next(
    new Error(
      'Direct registration is disabled. Request a verification code first.'
    )
  )
}

/** POST /api/auth/login */
export const loginUser = async (req, res, next) => {
  try {
    const emailCheck = validateEmail(req.body.email)
    if (!emailCheck.valid) {
      res.status(400)
      throw new Error(emailCheck.message)
    }

    const passwordCheck = validatePassword(req.body.password, {
      forLogin: true,
    })
    if (!passwordCheck.valid) {
      res.status(401)
      throw new Error('Invalid email or password')
    }

    const { email } = emailCheck
    const password = req.body.password

    const user = await User.findOne({ email }).select('+password')
    if (!user || !(await user.matchPassword(password))) {
      res.status(401)
      throw new Error('Invalid email or password')
    }

    if (user.isEmailVerified === false) {
      res.status(403)
      throw new Error(
        'Email not verified. Please complete sign up with the code sent to your email.'
      )
    }

    sendUserResponse(res, user)
  } catch (error) {
    next(error)
  }
}

/** GET /api/auth/me */
export const getMe = async (req, res, next) => {
  try {
    res.json({
      success: true,
      user: {
        id: req.user._id.toString(),
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
        avatar: req.user.avatar,
        joinedAt: req.user.createdAt,
      },
    })
  } catch (error) {
    next(error)
  }
}

/** PUT /api/auth/profile */
export const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
    if (!user) {
      res.status(404)
      throw new Error('User not found')
    }

    user.name = req.body.name || user.name

    if (req.body.email && req.body.email !== user.email) {
      const emailCheck = validateEmail(req.body.email)
      if (!emailCheck.valid) {
        res.status(400)
        throw new Error(emailCheck.message)
      }
      const taken = await User.findOne({ email: emailCheck.email })
      if (taken && taken._id.toString() !== user._id.toString()) {
        res.status(400)
        throw new Error('Email is already in use')
      }
      user.email = emailCheck.email
    }

    if (req.body.avatar) user.avatar = req.body.avatar

    if (req.body.password) {
      const passwordCheck = validatePassword(req.body.password)
      if (!passwordCheck.valid) {
        res.status(400)
        throw new Error(passwordCheck.message)
      }
      user.password = req.body.password
    }

    const updated = await user.save()

    res.json({
      success: true,
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
        avatar: updated.avatar,
        joinedAt: updated.createdAt,
      },
    })
  } catch (error) {
    next(error)
  }
}
