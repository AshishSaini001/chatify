import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import aiService from '../../services/aiService'

export const suggestReply = createAsyncThunk(
  'ai/suggestReply',
  async ({ message, context }, { rejectWithValue }) => {
    try {
      const response = await aiService.suggestReply({ message, context })
      return response.data.suggestions
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get suggestions')
    }
  }
)

export const summarizeConversation = createAsyncThunk(
  'ai/summarizeConversation',
  async ({ messages, maxLength }, { rejectWithValue }) => {
    try {
      const response = await aiService.summarizeConversation({ messages, maxLength })
      return response.data.summary
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to summarize conversation')
    }
  }
)

export const detectSpam = createAsyncThunk(
  'ai/detectSpam',
  async ({ message }, { rejectWithValue }) => {
    try {
      const response = await aiService.detectSpam({ message })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to detect spam')
    }
  }
)

export const aiChatbot = createAsyncThunk(
  'ai/aiChatbot',
  async ({ message, conversationHistory }, { rejectWithValue }) => {
    try {
      const response = await aiService.aiChatbot({ message, conversationHistory })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get AI response')
    }
  }
)

export const smartReply = createAsyncThunk(
  'ai/smartReply',
  async ({ conversation, lastMessage }, { rejectWithValue }) => {
    try {
      const response = await aiService.smartReply({ conversation, lastMessage })
      return response.data.reply
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get smart reply')
    }
  }
)

export const generateEmojiSuggestions = createAsyncThunk(
  'ai/generateEmojiSuggestions',
  async ({ message }, { rejectWithValue }) => {
    try {
      const response = await aiService.generateEmojiSuggestions({ message })
      return response.data.emojis
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get emoji suggestions')
    }
  }
)

const initialState = {
  suggestions: [],
  summary: '',
  spamDetection: null,
  aiResponse: '',
  smartReply: '',
  emojiSuggestions: [],
  isLoading: false,
  error: null,
  showSuggestions: false,
  currentMessageForSuggestions: null,
  aiChatHistory: []
}

const aiSlice = createSlice({
  name: 'ai',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    clearSuggestions: (state) => {
      state.suggestions = []
      state.showSuggestions = false
      state.currentMessageForSuggestions = null
    },
    toggleSuggestions: (state, action) => {
      const { message, show } = action.payload
      if (show !== undefined) {
        state.showSuggestions = show
        state.currentMessageForSuggestions = show ? message : null
      } else {
        state.showSuggestions = !state.showSuggestions
        state.currentMessageForSuggestions = state.showSuggestions ? message : null
      }
    },
    addToAIChatHistory: (state, action) => {
      const { role, content } = action.payload
      state.aiChatHistory.push({ role, content, timestamp: new Date().toISOString() })
      
      // Keep only last 20 messages
      if (state.aiChatHistory.length > 20) {
        state.aiChatHistory = state.aiChatHistory.slice(-20)
      }
    },
    clearAIChatHistory: (state) => {
      state.aiChatHistory = []
    },
    setAIResponse: (state, action) => {
      state.aiResponse = action.payload
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(suggestReply.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(suggestReply.fulfilled, (state, action) => {
        state.isLoading = false
        state.suggestions = action.payload
      })
      .addCase(suggestReply.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(summarizeConversation.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(summarizeConversation.fulfilled, (state, action) => {
        state.isLoading = false
        state.summary = action.payload
      })
      .addCase(summarizeConversation.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(detectSpam.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(detectSpam.fulfilled, (state, action) => {
        state.isLoading = false
        state.spamDetection = action.payload
      })
      .addCase(detectSpam.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(aiChatbot.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(aiChatbot.fulfilled, (state, action) => {
        state.isLoading = false
        state.aiResponse = action.payload.response
      })
      .addCase(aiChatbot.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(smartReply.fulfilled, (state, action) => {
        state.smartReply = action.payload
      })
      .addCase(smartReply.rejected, (state, action) => {
        state.error = action.payload
      })
      .addCase(generateEmojiSuggestions.fulfilled, (state, action) => {
        state.emojiSuggestions = action.payload
      })
      .addCase(generateEmojiSuggestions.rejected, (state, action) => {
        state.error = action.payload
      })
  }
})

export const {
  clearError,
  clearSuggestions,
  toggleSuggestions,
  addToAIChatHistory,
  clearAIChatHistory,
  setAIResponse
} = aiSlice.actions

export default aiSlice.reducer
