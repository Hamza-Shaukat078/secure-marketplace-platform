import axios, { type AxiosError } from 'axios'
import toast from 'react-hot-toast'
import { useAuthStore } from '../store/authStore'

const API_URL = import.meta.env.VITE_API_URL || ''

export type ApiEnvelope<T> = {
  data: T
}

export type Product = {
  id: string
  name: string
  description?: string
  price: number
  stock: number
  seller_id: string
  created_at?: string
  updated_at?: string
}

export type OrderItem = {
  productId: string
  quantity: number
  price?: number
  name?: string
}

export type Order = {
  id: string
  user_id: string
  status: string
  product_id: string
  quantity: number
  total_amount: number
  created_at?: string
}

export type Payment = {
  id: string
  orderId: string
  amount: number
  status: string
  transactionId: string
  createdAt?: string
}

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().getAccessToken()
    if (token) {
      config.headers = config.headers ?? {}
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<any>) => {
    const originalRequest: any = error.config

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true

      const refreshToken = useAuthStore.getState().refreshToken
      if (refreshToken) {
        try {
          const response = await axios.post<ApiEnvelope<{ accessToken: string }>>(`${API_URL}/auth/refresh`, { refreshToken })
          const { accessToken } = response.data.data
          useAuthStore.setState({ accessToken })

          originalRequest.headers = originalRequest.headers ?? {}
          originalRequest.headers.Authorization = `Bearer ${accessToken}`
          return api(originalRequest)
        } catch (refreshError) {
          await useAuthStore.getState().logout()
          toast.error('Session expired. Please login again.')
          return Promise.reject(refreshError)
        }
      }

      await useAuthStore.getState().logout()
    }

    if (error.response?.status && error.response.status >= 500) {
      toast.error('Server error. Please try again later.')
    }

    return Promise.reject(error)
  },
)

export const authAPI = {
  login: (credentials: { email: string; password: string }) => api.post('/auth/login', credentials),
  register: (userData: { email: string; password: string; role: string }) => api.post('/auth/register', userData),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  getCurrentUser: () => api.get('/auth/me'),
}

export const productsAPI = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<ApiEnvelope<{ products: Product[]; pagination: { page: number; limit: number; total: number; pages: number } }>>('/products', { params }),
  getById: (id: string) => api.get<ApiEnvelope<{ product: Product }>>(`/products/${id}`),
  create: (data: Partial<Product>) => api.post('/products', data),
  update: (id: string, data: Partial<Product>) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  getBySeller: (sellerId: string, params?: Record<string, unknown>) =>
    api.get<ApiEnvelope<{ products: Product[]; pagination: { page: number; limit: number; total: number; pages: number } }>>(
      `/products/seller/${sellerId}`,
      { params },
    ),
}

export const ordersAPI = {
  create: (data: { productId: string; quantity: number }) => api.post<ApiEnvelope<{ order: Order }>>('/orders', data),
  getMyOrders: () => api.get<ApiEnvelope<{ orders: Order[] }>>('/orders'),
  getById: (id: string) => api.get<ApiEnvelope<{ order: Order }>>(`/orders/${id}`),
  getAll: () => api.get<ApiEnvelope<{ orders: Order[] }>>('/orders/all/admin'),
}

export const paymentsAPI = {
  process: (data: { orderId: string; amount: number; paymentMethod: string; cardNumber: string; cardExpiry: string; cardCvv: string }) =>
    api.post<ApiEnvelope<{ payment: Payment }>>('/payments/process', data),
  getByOrderId: (orderId: string) => api.get<ApiEnvelope<{ payment: Payment }>>(`/payments/order/${orderId}`),
}

export default api
