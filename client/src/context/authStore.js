import { create } from 'zustand'
import api from '../utils/api'

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('sx_user') || 'null'),
  token: localStorage.getItem('sx_token') || null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('sx_token', data.token)
      localStorage.setItem('sx_user', JSON.stringify(data.user))
      set({ user: data.user, token: data.token, loading: false })
      return data.user
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed'
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  register: async (payload) => {
    set({ loading: true, error: null })
    try {
      const { data } = await api.post('/auth/register', payload)
      localStorage.setItem('sx_token', data.token)
      localStorage.setItem('sx_user', JSON.stringify(data.user))
      set({ user: data.user, token: data.token, loading: false })
      return data.user
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed'
      set({ error: msg, loading: false })
      throw new Error(msg)
    }
  },

  logout: () => {
    localStorage.removeItem('sx_token')
    localStorage.removeItem('sx_user')
    set({ user: null, token: null })
  },

  refreshMe: async () => {
    try {
      const { data } = await api.get('/auth/me')
      localStorage.setItem('sx_user', JSON.stringify(data.user))
      set({ user: data.user })
    } catch {}
  },

  updateUser: (updates) => {
    const user = { ...get().user, ...updates }
    localStorage.setItem('sx_user', JSON.stringify(user))
    set({ user })
  },

  isDriver: () => get().user?.role === 'driver',
  isRider: () => get().user?.role === 'rider',
  isAdmin: () => get().user?.role === 'admin',
}))

export default useAuthStore
