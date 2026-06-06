import mongoose from 'mongoose'

const MAX_RETRIES = 5
const RETRY_DELAY_MS = 3000

/**
 * Connect to MongoDB Atlas — retries before exit so startup is reliable.
 */
export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is missing in backend/.env')
    process.exit(1)
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const conn = await mongoose.connect(process.env.MONGODB_URI)
      console.log(`MongoDB connected: ${conn.connection.host}`)
      return
    } catch (error) {
      console.error(
        `Database connection attempt ${attempt}/${MAX_RETRIES} failed: ${error.message}`
      )
      if (attempt === MAX_RETRIES) {
        console.error(
          'Could not connect to MongoDB. Check MONGODB_URI and Atlas IP whitelist (0.0.0.0/0 for dev).'
        )
        process.exit(1)
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
    }
  }
}

export const isDbConnected = () => mongoose.connection.readyState === 1
