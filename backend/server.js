import dotenv from 'dotenv'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import { connectDB } from './src/config/db.js'
import { notFound, errorHandler } from './src/middleware/errorMiddleware.js'

import authRoutes from './src/routes/authRoutes.js'
import productRoutes from './src/routes/productRoutes.js'
import cartRoutes from './src/routes/cartRoutes.js'
import orderRoutes from './src/routes/orderRoutes.js'
import adminRoutes from './src/routes/adminRoutes.js'
import uploadRoutes from './src/routes/uploadRoutes.js'
import path from 'path'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// --- Middleware ---
const corsOrigin =
  process.env.NODE_ENV === 'development'
    ? (origin, callback) => {
        if (
          !origin ||
          /^http:\/\/localhost(:\d+)?$/.test(origin) ||
          /^http:\/\/127\.0\.0\.1(:\d+)?$/.test(origin)
        ) {
          callback(null, true)
        } else {
          callback(null, process.env.CLIENT_URL || 'http://localhost:5173')
        }
      }
    : process.env.CLIENT_URL || 'http://localhost:5173'

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'))
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'LUXE API is running' })
})

// --- API Routes (MVC) ---
app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api/orders', orderRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/upload', uploadRoutes)

const __dirname = path.resolve()
app.use('/uploads', express.static(path.join(__dirname, '/uploads')))

// Error handling
app.use(notFound)
app.use(errorHandler)

const startServer = async () => {
  await connectDB()
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`)
  })
}

startServer()
