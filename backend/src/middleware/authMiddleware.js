import jwt from 'jsonwebtoken'
import User from '../models/User.js'

/**
 * Protect routes — requires valid JWT in Authorization header
 */
export const protect = async (req, res, next) => {
  let token

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1]
  }

  if (!token) {
    res.status(401)
    return next(new Error('Not authorized — no token provided'))
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = await User.findById(decoded.id).select('-password')
    if (!req.user) {
      res.status(401)
      return next(new Error('Not authorized — user not found'))
    }
    next()
  } catch {
    res.status(401)
    next(new Error('Not authorized — invalid token'))
  }
}

/** Restrict access to admin users only */
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next()
  } else {
    res.status(403)
    next(new Error('Access denied — admin only'))
  }
}
