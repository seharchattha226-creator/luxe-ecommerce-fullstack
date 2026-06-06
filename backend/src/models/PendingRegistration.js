import mongoose from 'mongoose'

const pendingRegistrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, select: false },
    otpHash: { type: String, required: true, select: false },
    otpExpires: { type: Date, required: true },
    verifyAttempts: { type: Number, default: 0 },
    lastOtpSentAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

// Automatically delete expired registrations (TTL index)
// We set it to expire based on otpExpires field.
pendingRegistrationSchema.index({ otpExpires: 1 }, { expireAfterSeconds: 0 })

const PendingRegistration = mongoose.model(
  'PendingRegistration',
  pendingRegistrationSchema
)
export default PendingRegistration
