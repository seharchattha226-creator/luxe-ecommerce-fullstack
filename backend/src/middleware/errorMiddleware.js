/**
 * 404 handler — route not found
 */
export const notFound = (req, res, next) => {
  const error = new Error(`Not found — ${req.originalUrl}`)
  res.status(404)
  next(error)
}

/**
 * Global error handler — returns consistent JSON error responses
 */
export const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode

  res.status(statusCode).json({
    success: false,
    message: err.message || 'Server Error',
    ...(err.suggestion && { suggestion: err.suggestion }),
    ...(err.retryAfterSeconds != null && {
      retryAfterSeconds: err.retryAfterSeconds,
    }),
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  })
}
