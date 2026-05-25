import api from './api'

const authService = {
  // Register user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    return response
  },

  // Get current user
  getMe: async () => {
    const response = await api.get('/auth/me')
    return response
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/auth/logout')
    return response
  }
}

export default authService
