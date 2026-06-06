import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import { useStore } from '../store/useStore'
import { authApi } from '../services/api'
import {
  validateEmail,
  validateName,
  validatePassword,
  normalizeEmail,
} from '../utils/authValidation'
import Input from '../components/ui/Input'
import Button from '../components/ui/Button'

const OTP_VALID_SECONDS = 5 * 60
const RESEND_COOLDOWN_SEC = 60

const formatCountdown = (seconds) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [signupStep, setSignupStep] = useState('form')
  const [pendingEmail, setPendingEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [emailSuggestion, setEmailSuggestion] = useState(null)
  const [otpExpiresAt, setOtpExpiresAt] = useState(null)
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0)
  const [resendCooldownLeft, setResendCooldownLeft] = useState(0)
  const [devOtpHint, setDevOtpHint] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()
  const setAuth = useStore((s) => s.setAuth)
  const syncCartFromServer = useStore((s) => s.syncCartFromServer)
  const user = useStore((s) => s.user)

  useEffect(() => {
    if (user) navigate('/profile', { replace: true })
  }, [user, navigate])

  useEffect(() => {
    if (!otpExpiresAt) return undefined

    const tick = () => {
      setOtpSecondsLeft(
        Math.max(0, Math.ceil((otpExpiresAt - Date.now()) / 1000))
      )
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [otpExpiresAt])

  useEffect(() => {
    if (resendCooldownLeft <= 0) return undefined

    const id = setInterval(() => {
      setResendCooldownLeft((prev) => Math.max(0, prev - 1))
    }, 1000)

    return () => clearInterval(id)
  }, [resendCooldownLeft])

  const startOtpTimer = (expiresAt) => {
    const parsed = expiresAt ? new Date(expiresAt).getTime() : NaN
    const expMs = Number.isFinite(parsed)
      ? parsed
      : Date.now() + OTP_VALID_SECONDS * 1000
    setOtpExpiresAt(expMs)
    setOtpSecondsLeft(
      Math.max(0, Math.ceil((expMs - Date.now()) / 1000))
    )
    setResendCooldownLeft(RESEND_COOLDOWN_SEC)
    setOtp('')
  }

  const clearOtpTimer = () => {
    setOtpExpiresAt(null)
    setOtpSecondsLeft(0)
    setResendCooldownLeft(0)
    setDevOtpHint(false)
  }

  const resetSignupFlow = () => {
    setSignupStep('form')
    setPendingEmail('')
    setOtp('')
    clearOtpTimer()
  }

  const switchMode = (login) => {
    setIsLogin(login)
    resetSignupFlow()
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
    if (e.target.name === 'email') setEmailSuggestion(null)
  }

  const applyEmailSuggestion = () => {
    if (!emailSuggestion) return
    setForm((prev) => ({ ...prev, email: emailSuggestion }))
    setEmailSuggestion(null)
  }

  const validateSignupForm = () => {
    const nameErr = validateName(form.name)
    if (nameErr) return { message: nameErr }

    const emailErr = validateEmail(form.email, { checkSpelling: true })
    if (emailErr) {
      if (typeof emailErr === 'string') return { message: emailErr }
      return emailErr
    }

    const passErr = validatePassword(form.password, { signup: true })
    if (passErr) return { message: passErr }
    return null
  }

  const validateLoginForm = () => {
    const emailErr = validateEmail(form.email)
    if (emailErr) return emailErr
    if (!form.password) return 'Password is required'
    return null
  }

  const completeAuth = async (data, successMessage) => {
    setAuth({ user: data.user, token: data.token })
    try {
      await syncCartFromServer()
    } catch {
      /* account is created; cart can sync on next page load */
    }
    toast.success(successMessage)
    navigate(data.user.role === 'admin' ? '/admin' : '/profile')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    const err = validateLoginForm()
    if (err) {
      toast.error(err)
      return
    }

    setSubmitting(true)
    try {
      const email = normalizeEmail(form.email)
      const data = await authApi.login({ email, password: form.password })
      await completeAuth(data, 'Welcome back!')
    } catch (loginErr) {
      toast.error(loginErr.message || 'Sign in failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleRegisterRequest = async (e) => {
    e.preventDefault()
    const err = validateSignupForm()
    if (err) {
      if (err.suggestion) setEmailSuggestion(err.suggestion)
      toast.error(err.message)
      return
    }
    setEmailSuggestion(null)

    setSubmitting(true)
    const email = normalizeEmail(form.email)

    try {
      const data = await authApi.registerRequest({
        name: form.name.trim(),
        email,
        password: form.password,
      })
      setPendingEmail(email)
      setSignupStep('otp')
      startOtpTimer(data.expiresAt)
      setDevOtpHint(Boolean(data.devMode))
      toast.success(
        data.devMode
          ? 'Code printed in backend terminal (open npm run dev window)'
          : 'Verification code sent — valid for 5 minutes'
      )
    } catch (registerErr) {
      if (registerErr.suggestion) setEmailSuggestion(registerErr.suggestion)
      const msg = registerErr.message || ''
      const friendly = msg.includes('Something went wrong')
        ? 'Backend error. Make sure MongoDB is connected and run: cd backend && npm run dev'
        : msg || 'Could not start registration'
      toast.error(friendly)
    } finally {
      setSubmitting(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()

    if (otpSecondsLeft <= 0) {
      toast.error('Code expired. Tap Resend code to get a new one.')
      return
    }

    if (!/^\d{6}$/.test(otp.trim())) {
      toast.error('Enter the 6-digit code from your email')
      return
    }

    setSubmitting(true)
    try {
      const data = await authApi.verifyEmail({
        email: pendingEmail,
        otp: otp.trim(),
      })
      await completeAuth(data, 'Account created successfully!')
    } catch (verifyErr) {
      toast.error(verifyErr.message || 'Verification failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleResendOtp = async () => {
    if (resendCooldownLeft > 0) return

    setSubmitting(true)
    try {
      const data = await authApi.resendOtp({ email: pendingEmail })
      startOtpTimer(data.expiresAt)
      setDevOtpHint(Boolean(data.devMode))
      toast.success(
        data.devMode
          ? 'New code in backend terminal — valid for 5 minutes'
          : 'New code sent — valid for 5 minutes'
      )
    } catch (resendErr) {
      if (resendErr.retryAfterSeconds) {
        setResendCooldownLeft(resendErr.retryAfterSeconds)
      }
      toast.error(resendErr.message || 'Could not resend code')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = (e) => {
    if (isLogin) return handleLogin(e)
    if (signupStep === 'otp') return handleVerifyOtp(e)
    return handleRegisterRequest(e)
  }

  const showOtpStep = !isLogin && signupStep === 'otp'
  const otpExpired =
    showOtpStep && otpExpiresAt != null && otpSecondsLeft <= 0
  const canResend = resendCooldownLeft <= 0 && !submitting

  return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center px-4 py-24 sm:py-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-12">
          <Link to="/" className="font-display text-4xl font-bold tracking-tighter">
            LUXE
          </Link>
          <h1 className="font-editorial text-3xl font-medium mt-10 mb-4 text-black dark:text-white leading-tight">
            {isLogin
              ? 'Welcome back'
              : showOtpStep
                ? 'Verify your identity'
                : 'Create your account'}
          </h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed max-w-xs mx-auto font-medium">
            {isLogin
              ? 'Access your orders and private wishlist.'
              : showOtpStep
                ? `We've sent a code to ${pendingEmail}`
                : 'Join our circle for a curated shopping experience.'}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-8 sm:p-10 rounded-3xl border border-gray-100 dark:border-gray-900 bg-gray-50/50 dark:bg-gray-900/50 backdrop-blur-xl space-y-6"
        >
          {showOtpStep ? (
            <>
              {devOtpHint && (
                <p className="text-[11px] uppercase tracking-widest font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/50 rounded-xl px-4 py-3">
                  Development Mode: Code is in the terminal.
                </p>
              )}
              <Input
                label="Verification code"
                name="otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                maxLength={6}
                placeholder="000000"
                value={otp}
                className="text-center tracking-[1em] font-bold text-lg"
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
              />

              <div
                className={`rounded-xl px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-center ${
                  otpExpired
                    ? 'bg-red-50 text-red-600 border border-red-100'
                    : 'bg-white/50 dark:bg-white/5 text-gray-500'
                }`}
              >
                {otpExpired ? (
                  <p>Code expired</p>
                ) : (
                  <p>
                    Expires in{' '}
                    <span className="text-black dark:text-white">
                      {formatCountdown(otpSecondsLeft)}
                    </span>
                  </p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={submitting}
              >
                {submitting
                  ? 'Verifying...'
                  : otpExpired
                    ? 'Request New Code'
                    : 'Verify Account'}
              </Button>

              <div className="flex flex-col gap-3 text-center text-[11px] font-bold uppercase tracking-widest">
                <button
                  type="button"
                  disabled={!canResend}
                  onClick={handleResendOtp}
                  className="text-black dark:text-white hover:opacity-60 disabled:opacity-30 transition-opacity"
                >
                  {resendCooldownLeft > 0
                    ? `Resend in ${formatCountdown(resendCooldownLeft)}`
                    : 'Resend code'}
                </button>
                <button
                  type="button"
                  onClick={resetSignupFlow}
                  className="text-gray-400 hover:text-black dark:hover:text-white transition-colors"
                >
                  Edit Details
                </button>
              </div>
            </>
          ) : (
            <>
              {!isLogin && (
                <Input
                  label="Full Name"
                  name="name"
                  required
                  placeholder="John Doe"
                  value={form.name}
                  onChange={handleChange}
                />
              )}
              <Input
                label="Email Address"
                name="email"
                type="email"
                required
                placeholder="john@example.com"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
              />
              {!isLogin && emailSuggestion && (
                <div className="rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-[11px] font-bold uppercase tracking-widest text-amber-700">
                  <p>Did you mean {emailSuggestion}?</p>
                  <button
                    type="button"
                    onClick={applyEmailSuggestion}
                    className="mt-2 underline underline-offset-4"
                  >
                    Use Suggestion
                  </button>
                </div>
              )}
              <Input
                label="Password"
                name="password"
                type="password"
                required
                placeholder="••••••••"
                minLength={isLogin ? 6 : 8}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                value={form.password}
                onChange={handleChange}
              />
              {!isLogin && (
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                  8+ characters · Uppercase · Number
                </p>
              )}

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={submitting}
              >
                {submitting
                  ? 'Please wait...'
                  : isLogin
                    ? 'Sign In'
                    : 'Get Verification Code'}
              </Button>
            </>
          )}
        </form>

        <p className="text-center text-[11px] font-bold uppercase tracking-widest text-gray-400 mt-10">
          {isLogin ? "New to LUXE?" : 'Already a member?'}{' '}
          <button
            type="button"
            onClick={() => switchMode(!isLogin)}
            className="text-black dark:text-white hover:opacity-60 transition-opacity"
          >
            {isLogin ? 'Create Account' : 'Sign In'}
          </button>
        </p>
      </motion.div>
    </div>
  )
}

