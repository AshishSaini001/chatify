import api from './api'

const chatService = {
  // Get chat history with user
  getChatHistory: async (userId, params = {}) => {
    console.log("=== chatService.getChatHistory ===")
    console.log("Fetching chat history for user:", userId)
    console.log("Params:", params)
    try {
      const response = await api.get(`/chat/${userId}`, { params })
      console.log("getChatHistory API response:", response)
      console.log("getChatHistory response data:", response.data)
      console.log("=== END chatService.getChatHistory ===")
      return response
    } catch (error) {
      console.error("getChatHistory API error:", error)
      console.error("getChatHistory error response:", error.response)
      throw error
    }
  },

  // Send message
  sendMessage: async (messageData) => {
    console.log('chatService.sendMessage called with:', messageData)
    const response = await api.post('/chat/send', messageData)
    console.log('chatService.sendMessage response:', response)
    return response
  },

  // Edit message
  editMessage: async (messageId, messageData) => {
    const response = await api.put(`/chat/edit/${messageId}`, messageData)
    return response
  },

  // Delete message
  deleteMessage: async (messageId) => {
    const response = await api.delete(`/chat/delete/${messageId}`)
    return response
  },

  // Add reaction to message
  addReaction: async (messageId, reactionData) => {
    const response = await api.post(`/chat/react/${messageId}`, reactionData)
    return response
  },

  // Remove reaction from message
  removeReaction: async (messageId, emoji) => {
    const response = await api.delete(`/chat/react/${messageId}/${emoji}`)
    return response
  },

  // Get chat list (all conversations)
  getChatList: async () => {
    console.log("Fetching chat list for current user");
    const response = await api.get('/chat/list')
    return response
  },

  // Get unread messages count
  getUnreadCount: async () => {
    const response = await api.get('/chat/unread/count')
    return response
  }
}

export default chatService
