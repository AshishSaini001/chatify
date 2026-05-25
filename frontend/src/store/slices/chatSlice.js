import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import chatService from '../../services/chatService'

const normalizeMessageIds = (message = {}) => ({
  ...message,
  senderId: message.senderId || message.sender?.id || null,
  receiverId: message.receiverId || message.receiver?.id || null
})

// Async thunks
export const getChatHistory = createAsyncThunk(
  'chat/getChatHistory',
  async ({ userId, page = 1, before }, { rejectWithValue }) => {
    try {
      const response = await chatService.getChatHistory(userId, { page, before })
      return { userId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get chat history')
    }
  }
)

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ receiverId, content, type = 'TEXT' }, { rejectWithValue }) => {
    try {
      console.log('sendMessage action called with:', { receiverId, content, type })
      const response = await chatService.sendMessage({ receiverId, content, type })
      console.log('sendMessage response:', response)
      return response.data
    } catch (error) {
      console.error('sendMessage error:', error)
      return rejectWithValue(error.response?.data?.error || 'Failed to send message')
    }
  }
)

export const getChatList = createAsyncThunk(
  'chat/getChatList',
  async (_, { rejectWithValue }) => {
    try {
      const response = await chatService.getChatList()
      return response.data.chatList
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get chat list')
    }
  }
)

export const getUnreadCount = createAsyncThunk(
  'chat/getUnreadCount',
  async (_, { rejectWithValue }) => {
    try {
      const response = await chatService.getUnreadCount()
      return response.data.unreadCount
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get unread count')
    }
  }
)

export const editMessage = createAsyncThunk(
  'chat/editMessage',
  async ({ messageId, content }, { rejectWithValue }) => {
    try {
      const response = await chatService.editMessage(messageId, { content })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to edit message')
    }
  }
)

export const deleteMessage = createAsyncThunk(
  'chat/deleteMessage',
  async (messageId, { rejectWithValue }) => {
    try {
      const response = await chatService.deleteMessage(messageId)
      return { messageId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to delete message')
    }
  }
)

export const addReaction = createAsyncThunk(
  'chat/addReaction',
  async ({ messageId, emoji }, { rejectWithValue }) => {
    try {
      const response = await chatService.addReaction(messageId, { emoji })
      return { messageId, reaction: response.data.reaction }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to add reaction')
    }
  }
)

export const removeReaction = createAsyncThunk(
  'chat/removeReaction',
  async ({ messageId, emoji }, { rejectWithValue }) => {
    try {
      await chatService.removeReaction(messageId, emoji)
      return { messageId, emoji }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to remove reaction')
    }
  }
)

// Initial state
const initialState = {
  messages: {},
  chatList: [],
  currentChat: null,
  unreadCount: 0,
  isLoading: false,
  isSending: false,
  error: null,
  typingUsers: {},
  onlineUsers: []
}

// Slice
const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setCurrentChat: (state, action) => {
      state.currentChat = action.payload
    },
    addMessage: (state, action) => {
      const message = normalizeMessageIds(action.payload?.message)
      console.log('=== addMessage DEBUG ===')
      console.log('addMessage called with:', message)
      console.log('currentChat:', state.currentChat)
      
      // CRITICAL FIX: The chatId should ALWAYS be the other user's ID (the chat target)
      // If we're chatting with someone, all messages should be stored under their ID
      let chatId
      if (state.currentChat?.id === message.senderId) {
        // Current chat target sent the message
        chatId = message.senderId
        console.log('addMessage Case 1: Current chat target sent the message')
      } else if (state.currentChat?.id === message.receiverId) {
        // Current chat target received the message  
        chatId = message.receiverId
        console.log('addMessage Case 2: Current chat target received the message')
      } else {
        // Fallback: Use the current chat target ID as the key
        chatId = state.currentChat?.id
        console.log('addMessage Case 3: Fallback - using current chat target ID:', chatId)
      }
      
      console.log('addMessage Final calculated chatId:', chatId)
      
      if (!state.messages[chatId]) {
        state.messages[chatId] = []
        console.log('addMessage Created new messages array for chatId:', chatId)
      }
      
      // Add message if it doesn't exist
      const messageExists = state.messages[chatId].some(msg => msg.id === message.id)
      if (!messageExists) {
        state.messages[chatId].push(message)
        console.log('addMessage Message added to chat:', chatId)
        console.log('addMessage Messages for this chat now:', state.messages[chatId].length)
      } else {
        console.log('addMessage Message already exists, not adding duplicate')
      }
      
      // Update chat list
      const chatIndex = state.chatList.findIndex(chat => chat.user.id === chatId)
      if (chatIndex !== -1) {
        state.chatList[chatIndex].lastMessage = {
          id: message.id,
          content: message.content,
          createdAt: message.createdAt,
          senderId: message.senderId
        }
        // Move chat to top
        const chat = state.chatList.splice(chatIndex, 1)[0]
        state.chatList.unshift(chat)
      }
      console.log('=== END addMessage DEBUG ===')
    },
    updateMessage: (state, action) => {
      const { messageId, content, editedAt } = action.payload
      
      // Update in all chat histories
      Object.keys(state.messages).forEach(chatId => {
        const messageIndex = state.messages[chatId].findIndex(msg => msg.id === messageId)
        if (messageIndex !== -1) {
          state.messages[chatId][messageIndex] = {
            ...state.messages[chatId][messageIndex],
            content,
            isEdited: true,
            editedAt
          }
        }
      })
      
      // Update in chat list
      state.chatList.forEach(chat => {
        if (chat.lastMessage?.id === messageId) {
          chat.lastMessage.content = content
        }
      })
    },
    removeMessage: (state, action) => {
      const { messageId } = action.payload
      
      // Remove from all chat histories
      Object.keys(state.messages).forEach(chatId => {
        state.messages[chatId] = state.messages[chatId].filter(msg => msg.id !== messageId)
      })
      
      // Remove from chat list
      state.chatList.forEach(chat => {
        if (chat.lastMessage?.id === messageId) {
          chat.lastMessage = null
        }
      })
    },
    setTypingUser: (state, action) => {
      const { userId, username, isTyping } = action.payload
      if (isTyping) {
        state.typingUsers[userId] = username
      } else {
        delete state.typingUsers[userId]
      }
    },
    setOnlineUsers: (state, action) => {
      const users = action.payload?.users || []
      const onlineUserIds = new Set(users.map(user => user.id))

      state.onlineUsers = users

      // Keep chat list status badges in sync with live socket presence.
      state.chatList = state.chatList.map(chat => ({
        ...chat,
        user: {
          ...chat.user,
          status: onlineUserIds.has(chat.user.id) ? 'online' : 'offline'
        }
      }))

      if (state.currentChat?.id) {
        state.currentChat = {
          ...state.currentChat,
          status: onlineUserIds.has(state.currentChat.id) ? 'online' : 'offline'
        }
      }
    },
    incrementUnreadCount: (state) => {
      state.unreadCount += 1
    },
    clearUnreadCount: (state) => {
      state.unreadCount = 0
    }
  },
  extraReducers: (builder) => {
    builder
      // Get Chat History
      .addCase(getChatHistory.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getChatHistory.fulfilled, (state, action) => {
        state.isLoading = false
        console.log("=== getChatHistory.fulfilled DEBUG ===")
        console.log("action.payload:", JSON.stringify(action.payload, null, 2))
        
        const { userId, messages, pagination } = action.payload
        
        console.log("Loading chat history for user:", userId)
        console.log("Messages received:", messages.length)
        console.log("Pagination:", pagination)
        console.log("Current messages state before:", JSON.stringify(state.messages, null, 2))
        
        if (!state.messages[userId]) {
          state.messages[userId] = []
          console.log("Created new messages array for user:", userId)
        }
        
        // Append messages (for infinite scroll)
        const normalizedMessages = (messages || []).map(normalizeMessageIds)

        if (pagination.page === 1) {
          state.messages[userId] = normalizedMessages
          console.log("Set initial messages for user:", userId, "count:", state.messages[userId].length)
        } else {
          state.messages[userId] = [...normalizedMessages, ...state.messages[userId]]
          console.log("Appended messages for user:", userId, "total:", state.messages[userId].length)
        }
        
        console.log("Final messages state after:", JSON.stringify(state.messages, null, 2))
        console.log("=== END getChatHistory.fulfilled DEBUG ===")
      })
      .addCase(getChatHistory.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.isSending = true
        state.error = null
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.isSending = false
        console.log("=== sendMessage.fulfilled DEBUG ===")
        console.log("action.payload:", JSON.stringify(action.payload, null, 2))
        
        // The payload structure is {message: {...}, delivered: true}
        // So action.payload.message contains the actual message object
        if (action.payload && action.payload.message) {
          const message = normalizeMessageIds(action.payload.message)
          
          console.log("Message object:", JSON.stringify(message, null, 2))
          console.log("Message senderId:", message.senderId)
          console.log("Message receiverId:", message.receiverId)
          console.log("Current chat target ID:", state.currentChat?.id)
          
          // CRITICAL FIX: The chatId should ALWAYS be the other user's ID (the chat target)
          // If we're chatting with 'raj' (cmn5xup4k0000107y7b8ll5ke), then all messages
          // should be stored under that key, regardless of who sent them
          let chatId
          if (state.currentChat?.id === message.senderId) {
            // Current chat target sent the message
            chatId = message.senderId
            console.log("Case 1: Current chat target sent the message")
          } else if (state.currentChat?.id === message.receiverId) {
            // Current chat target received the message  
            chatId = message.receiverId
            console.log("Case 2: Current chat target received the message")
          } else {
            // Fallback: Use the current chat target ID as the key
            chatId = state.currentChat?.id
            console.log("Case 3: Fallback - using current chat target ID:", chatId)
          }
          
          console.log("Final calculated chatId:", chatId)
          console.log("Before adding - messages state:", JSON.stringify(state.messages, null, 2))
          
          if (!state.messages[chatId]) {
            state.messages[chatId] = []
            console.log("Created new messages array for chatId:", chatId)
          }
          
          // Add message if it doesn't exist
          const messageExists = state.messages[chatId].some(msg => msg.id === message.id)
          if (!messageExists) {
            state.messages[chatId].push(message)
            console.log("Message added to Redux state successfully for chatId:", chatId)
            console.log("Messages for this chat now:", state.messages[chatId].length)
            console.log("After adding - messages state:", JSON.stringify(state.messages, null, 2))
          } else {
            console.log("Message already exists, not adding duplicate")
          }
        } else {
          console.log("No message found in action.payload")
        }
        console.log("=== END sendMessage.fulfilled DEBUG ===")
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isSending = false
        state.error = action.payload
      })
      // Get Chat List
      .addCase(getChatList.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getChatList.fulfilled, (state, action) => {
        state.isLoading = false
        state.chatList = action.payload
      })
      .addCase(getChatList.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      // Get Unread Count
      .addCase(getUnreadCount.fulfilled, (state, action) => {
        state.unreadCount = action.payload
      })
      // Edit Message
      .addCase(editMessage.fulfilled, (state, action) => {
        const { message } = action.payload.data
        chatSlice.caseReducers.updateMessage(state, { payload: message })
      })
      // Delete Message
      .addCase(deleteMessage.fulfilled, (state, action) => {
        chatSlice.caseReducers.removeMessage(state, action)
      })
      // Add Reaction
      .addCase(addReaction.fulfilled, (state, action) => {
        const { messageId, reaction } = action.payload
        
        // Update message with new reaction
        Object.keys(state.messages).forEach(chatId => {
          const messageIndex = state.messages[chatId].findIndex(msg => msg.id === messageId)
          if (messageIndex !== -1) {
            if (!state.messages[chatId][messageIndex].reactions) {
              state.messages[chatId][messageIndex].reactions = []
            }
            state.messages[chatId][messageIndex].reactions.push(reaction)
          }
        })
      })
      // Remove Reaction
      .addCase(removeReaction.fulfilled, (state, action) => {
        const { messageId, emoji } = action.payload
        
        // Remove reaction from message
        Object.keys(state.messages).forEach(chatId => {
          const messageIndex = state.messages[chatId].findIndex(msg => msg.id === messageId)
          if (messageIndex !== -1) {
            state.messages[chatId][messageIndex].reactions = 
              state.messages[chatId][messageIndex].reactions.filter(
                reaction => reaction.emoji !== emoji
              )
          }
        })
      })
  }
})

export const {
  clearError,
  setCurrentChat,
  addMessage,
  updateMessage,
  removeMessage,
  setTypingUser,
  setOnlineUsers,
  incrementUnreadCount,
  clearUnreadCount
} = chatSlice.actions

// Additional actions
export const clearCurrentChat = () => (dispatch) => {
  dispatch(setCurrentChat(null))
}

export default chatSlice.reducer
