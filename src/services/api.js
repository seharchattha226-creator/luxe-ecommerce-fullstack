/**
 * API client for LUXE ecommerce backend.
 * Uses Vite proxy in dev (/api → localhost:5000) or VITE_API_URL in production.
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api'

/** In-memory token — used right after login before persist writes localStorage */
let memoryToken = null

export const setApiToken = (token) => {
  memoryToken = token || null
}

const readTokenFromStorage = () => {
  try {
    const stored = localStorage.getItem('luxe-store')
    if (!stored) return null
    const parsed = JSON.parse(stored)
    return parsed?.state?.token || null
  } catch {
    return null
  }
}

// Restore token when the app loads
memoryToken = readTokenFromStorage()

const getToken = () => memoryToken || readTokenFromStorage()

/** Core fetch wrapper with JSON and auth headers */
async function request(endpoint, options = {}) {
  const token = getToken()
  const headers = {
    ...options.headers,
  }

  // Only set Content-Type if it's not explicitly set to undefined (for FormData)
  if (headers['Content-Type'] === undefined) {
    delete headers['Content-Type']
  } else if (!headers['Content-Type']) {
    headers['Content-Type'] = 'application/json'
  }

  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers,
    })
  } catch (err) {
    throw new Error(
      'Cannot reach the server. Start the backend: cd backend && npm run dev'
    )
  }

  const text = await res.text()
  let data = {}
  try {
    data = text ? JSON.parse(text) : {}
  } catch {
    data = {}
  }

  if (!res.ok) {
    let message = data.message
    if (!message) {
      if (res.status === 502 || res.status === 503) {
        message =
          'Backend is not running or database is down. Run: cd backend && npm run dev'
      } else if (res.status === 429) {
        message = 'Too many attempts. Please wait and try again.'
      } else {
        message = `Request failed (${res.status}). Check that the backend is running.`
      }
    }
    const err = new Error(message)
    if (data.suggestion) err.suggestion = data.suggestion
    if (data.retryAfterSeconds != null) {
      err.retryAfterSeconds = data.retryAfterSeconds
    }
    throw err
  }

  return data
}

// --- Auth ---
export const authApi = {
  registerRequest: (body) =>
    request('/auth/register-request', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  verifyEmail: (body) =>
    request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  resendOtp: (body) =>
    request('/auth/resend-otp', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  updateProfile: (body) =>
    request('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
}

// --- Products ---
export const productsApi = {
  getAll: (params = {}) => {
    const query = new URLSearchParams(
      Object.entries(params).filter(([, v]) => v != null && v !== '')
    ).toString()
    return request(`/products${query ? `?${query}` : ''}`)
  },
  getBySlug: (slug) => request(`/products/${slug}`),
}

// --- Cart ---
export const cartApi = {
  get: () => request('/cart'),
  add: (body) =>
    request('/cart', { method: 'POST', body: JSON.stringify(body) }),
  update: (itemId, body) =>
    request(`/cart/${itemId}`, { method: 'PUT', body: JSON.stringify(body) }),
  remove: (itemId) => request(`/cart/${itemId}`, { method: 'DELETE' }),
  clear: () => request('/cart', { method: 'DELETE' }),
}

// --- Orders ---
export const ordersApi = {
  create: (body) =>
    request('/orders', { method: 'POST', body: JSON.stringify(body) }),
  getMine: () => request('/orders'),
  getById: (id) => request(`/orders/${id}`),
}

// --- Admin ---
export const adminApi = {
  dashboard: () => request('/admin/dashboard'),
  users: () => request('/admin/users'),
  orders: () => request('/admin/orders'),
  products: () => request('/admin/products'),
  createProduct: (body) =>
    request('/admin/products', {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  updateProduct: (id, body) =>
    request(`/admin/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(body),
    }),
  deleteProduct: (id) =>
    request(`/admin/products/${id}`, {
      method: 'DELETE',
    }),
  updateOrderStatus: (id, status) =>
    request(`/admin/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  updateUserRole: (id, role) =>
    request(`/admin/users/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    }),
  uploadImage: (formData) =>
    request('/upload', {
      method: 'POST',
      body: formData,
      headers: {
        // Fetch will automatically set the correct boundary for FormData
        'Content-Type': undefined,
      },
    }),
}
