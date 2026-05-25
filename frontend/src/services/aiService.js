import api from './api'

const aiService = {
  // Get reply suggestions
  suggestReply: async (data) => {
    const response = await api.post('/ai/suggest-reply', data)
    return response
  },

  // Summarize conversation
  summarizeConversation: async (data) => {
    const response = await api.post('/ai/summarize', data)
    return response
  },

  // Detect spam in message
  detectSpam: async (data) => {
    const response = await api.post('/ai/detect-spam', data)
    return response
  },

  // AI chatbot conversation
  aiChatbot: async (data) => {
    const response = await api.post('/ai/chatbot', data)
    return response
  },

  // Get smart reply
  smartReply: async (data) => {
    const response = await api.post('/ai/smart-reply', data)
    return response
  },

  // Generate emoji suggestions
  generateEmojiSuggestions: async (data) => {
    const response = await api.post('/ai/emoji-suggestions', data)
    return response
  }
}

export default aiService
