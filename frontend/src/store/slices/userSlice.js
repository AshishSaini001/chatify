import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import userService from '../../services/userService'
import { updateUserStatus as updateAuthStatus } from './authSlice'

export const getUsers = createAsyncThunk(
  'user/getUsers',
  async ({ search, page = 1 }, { rejectWithValue }) => {
    try {
      const response = await userService.getUsers({ search, page })
      return response.data
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get users')
    }
  }
)

export const getUserById = createAsyncThunk(
  'user/getUserById',
  async (userId, { rejectWithValue }) => {
    try {
      const response = await userService.getUserById(userId)
      return response.data.user
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get user')
    }
  }
)

export const updateProfile = createAsyncThunk(
  'user/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await userService.updateProfile(profileData)
      return response.data.user
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update profile')
    }
  }
)

export const getOnlineUsers = createAsyncThunk(
  'user/getOnlineUsers',
  async (_, { rejectWithValue }) => {
    try {
      const response = await userService.getOnlineUsers()
      return response.data.users
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get online users')
    }
  }
)

export const updateStatus = createAsyncThunk(
  'user/updateStatus',
  async (status, { rejectWithValue, dispatch }) => {
    try {
      const response = await userService.updateStatus(status)
      // Also update auth slice status
      dispatch(updateAuthStatus(status))
      return { status, user: response.data.user }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to update status')
    }
  }
)

const initialState = {
  users: [],
  onlineUsers: [],
  currentUser: null,
  isLoading: false,
  error: null,
  pagination: {
    page: 1,
    limit: 20,
    total: 0,
    pages: 0
  }
}

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    updateOnlineStatus: (state, action) => {
      const { userId, status } = action.payload
      const user = state.users.find(u => u.id === userId)
      if (user) {
        user.status = status
      }
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(getUsers.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(getUsers.fulfilled, (state, action) => {
        state.isLoading = false
        const { users, pagination } = action.payload
        state.users = pagination.page === 1 ? users : [...state.users, ...users]
        state.pagination = pagination
      })
      .addCase(getUsers.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(getUserById.fulfilled, (state, action) => {
        state.currentUser = action.payload
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.currentUser = action.payload
      })
      .addCase(getOnlineUsers.fulfilled, (state, action) => {
        state.onlineUsers = action.payload
      })
      .addCase(updateStatus.fulfilled, (state, action) => {
        const { status } = action.payload
        // Update current user status in auth slice as well
        if (state.currentUser) {
          state.currentUser.status = status
        }
        // Update status in users list
        const userIndex = state.users.findIndex(u => u.id === state.currentUser?.id)
        if (userIndex !== -1) {
          state.users[userIndex].status = status
        }
      })
  }
})

export const { clearError, updateOnlineStatus } = userSlice.actions
export default userSlice.reducer
