import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import axios from 'axios'
import toast from 'react-hot-toast'

export type UserRole = 'ADMIN' | 'SELLER' | 'BUYER' | string

export type AuthUser = {
  id: string
  email: string
  role: UserRole
}

type AuthState = {
  user: AuthUser | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  loading: boolean

  login: (credentials: { email: string; password: string }) => Promise<boolean>
  register: (userData: { email: string; password: string; role: UserRole }) => Promise<boolean>
  logout: () => Promise<void>
  getAccessToken: () => string | null
}

type AuthResponse = {
  data: {
    user: AuthUser
    accessToken: string
    refreshToken: string
  }
}

const API_URL = import.meta.env.VITE_API_URL || ''

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      loading: false,

      login: async (credentials) => {
        set({ loading: true })
        try {
          const response = await axios.post<{ data: AuthResponse['data'] }>(`${API_URL}/auth/login`, credentials)
          const { user, accessToken, refreshToken } = response.data.data

          set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            loading: false,
          })

          toast.success('Login successful!')
          return true
        } catch (error: any) {
          set({ loading: false })
          toast.error(error?.response?.data?.error || 'Login failed')
          return false
        }
      },

      register: async (userData) => {
        set({ loading: true })
        try {
          const response = await axios.post<{ data: AuthResponse['data'] }>(`${API_URL}/auth/register`, userData)
          const { user, accessToken, refreshToken } = response.data.data

          set({
            user,
            accessToken,
            refreshToken,
            isAuthenticated: true,
            loading: false,
          })

          toast.success('Registration successful!')
          return true
        } catch (error: any) {
          set({ loading: false })
          toast.error(error?.response?.data?.error || 'Registration failed')
          return false
        }
      },

      logout: async () => {
        try {
          const refreshToken = get().refreshToken
          if (refreshToken) {
            await axios.post(
              `${API_URL}/auth/logout`,
              { refreshToken },
              {
                headers: { Authorization: `Bearer ${get().accessToken ?? ''}` },
              },
            )
          }
        } catch (error) {
          // Intentionally ignored: we always clear local auth state.
          console.error('Logout error:', error)
        } finally {
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            isAuthenticated: false,
            loading: false,
          })
          toast.success('Logged out successfully')
        }
      },

      getAccessToken: () => get().accessToken,
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
