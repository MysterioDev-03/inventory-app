import axios from 'axios'

// Determines base URL based on environment:
// - Production (Vercel):  VITE_API_URL = https://your-render-app.onrender.com
// - Docker (Nginx):       /api  (nginx rewrites to backend:8000)
// - Dev (Vite proxy):     /api  (vite rewrites to localhost:8000)
const BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' }
})

// Surfaces FastAPI/Pydantic error messages automatically
api.interceptors.response.use(
  res => res,
  err => {
    const detail = err.response?.data?.detail
    if (detail && typeof detail === 'string') {
      err.message = detail
    } else if (Array.isArray(detail)) {
      err.message = detail.map(d => d.msg).join(', ')
    }
    return Promise.reject(err)
  }
)

// ── Products ──────────────────────────────────────────
export const getProducts    = ()         => api.get('/products/')
export const getProduct     = (id)       => api.get(`/products/${id}`)
export const createProduct  = (data)     => api.post('/products/', data)
export const updateProduct  = (id, data) => api.put(`/products/${id}`, data)
export const deleteProduct  = (id)       => api.delete(`/products/${id}`)

// ── Customers ─────────────────────────────────────────
export const getCustomers   = ()         => api.get('/customers/')
export const getCustomer    = (id)       => api.get(`/customers/${id}`)
export const createCustomer = (data)     => api.post('/customers/', data)
export const updateCustomer = (id, data) => api.put(`/customers/${id}`, data)
export const deleteCustomer = (id)       => api.delete(`/customers/${id}`)

// ── Orders ────────────────────────────────────────────
export const getOrders      = ()         => api.get('/orders/')
export const getOrder       = (id)       => api.get(`/orders/${id}`)
export const createOrder    = (data)     => api.post('/orders/', data)

export default api