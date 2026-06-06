import express from 'express'
import {
  registerUser,
  registerRequest,
  resendOtp,
  verifyEmail,
  loginUser,
  getMe,
  updateProfile,
} from '../controllers/authController.js'
import { protect } from '../middleware/authMiddleware.js'
import { authLimiter, otpLimiter } from '../middleware/rateLimitMiddleware.js'

const router = express.Router()

router.use(authLimiter)

router.post('/register-request', otpLimiter, registerRequest)
router.post('/resend-otp', otpLimiter, resendOtp)
router.post('/verify-email', verifyEmail)
router.post('/register', registerUser)
router.post('/login', loginUser)
router.get('/me', protect, getMe)
router.put('/profile', protect, updateProfile)

export default router
