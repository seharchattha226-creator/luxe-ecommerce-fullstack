/** Format number as USD currency */
export const formatPrice = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)

/** Calculate discount percentage */
export const getDiscountPercent = (price, originalPrice) => {
  if (!originalPrice || originalPrice <= price) return 0
  return Math.round(((originalPrice - price) / originalPrice) * 100)
}

/** Get full image URL (handles both local and remote URLs) */
export const getImageUrl = (path) => {
  if (!path) return ''
  if (path.startsWith('http') || path.startsWith('data:')) return path
  
  // In development, backend is on port 5000
  const isDev = import.meta.env.DEV
  const backendUrl = isDev ? 'http://localhost:5000' : window.location.origin
  
  return `${backendUrl}${path.startsWith('/') ? '' : '/'}${path}`
}
