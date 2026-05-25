import api from './api'

const userService = {
  // Get all users with search and pagination
  getUsers: async (params = {}) => {
    const response = await api.get('/users', { params })
    return response
  },

  // Get user by ID
  getUserById: async (userId) => {
    const response = await api.get(`/users/${userId}`)
    return response
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const response = await api.put('/users/update', profileData)
    return response
  },

  // Update user status
  updateStatus: async (status) => {
    const response = await api.put('/users/status', { status })
    return response
  },

  // Get online users
  getOnlineUsers: async () => {
    const response = await api.get('/users/online')
    return response
  }
}

export default userService
