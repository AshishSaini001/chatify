import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import groupService from '../../services/groupService'

export const createGroup = createAsyncThunk(
  'group/createGroup',
  async (groupData, { rejectWithValue }) => {
    try {
      const response = await groupService.createGroup(groupData)
      return response.data.group
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to create group')
    }
  }
)

export const getUserGroups = createAsyncThunk(
  'group/getUserGroups',
  async (_, { rejectWithValue }) => {
    try {
      const response = await groupService.getUserGroups()
      return response.data.groups
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get user groups')
    }
  }
)

export const getGroupById = createAsyncThunk(
  'group/getGroupById',
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await groupService.getGroupById(groupId)
      return response.data.group
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get group')
    }
  }
)

export const getGroupMessages = createAsyncThunk(
  'group/getGroupMessages',
  async ({ groupId, page = 1, before }, { rejectWithValue }) => {
    try {
      const response = await groupService.getGroupMessages(groupId, { page, before })
      return { groupId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to get group messages')
    }
  }
)

export const sendGroupMessage = createAsyncThunk(
  'group/sendGroupMessage',
  async ({ groupId, content, type = 'TEXT' }, { rejectWithValue }) => {
    try {
      const response = await groupService.sendGroupMessage(groupId, { content, type })
      return { groupId, message: response.data.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to send group message')
    }
  }
)

export const addMember = createAsyncThunk(
  'group/addMember',
  async ({ groupId, userIds }, { rejectWithValue }) => {
    try {
      const response = await groupService.addMember(groupId, { userIds })
      return { groupId, members: response.data.members }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to add members')
    }
  }
)

export const removeMember = createAsyncThunk(
  'group/removeMember',
  async ({ groupId, userId }, { rejectWithValue }) => {
    try {
      const response = await groupService.removeMember(groupId, userId)
      return { groupId, removedUser: response.data.removedUser }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to remove member')
    }
  }
)

export const leaveGroup = createAsyncThunk(
  'group/leaveGroup',
  async (groupId, { rejectWithValue }) => {
    try {
      const response = await groupService.leaveGroup(groupId)
      return { groupId, ...response.data }
    } catch (error) {
      return rejectWithValue(error.response?.data?.error || 'Failed to leave group')
    }
  }
)

const initialState = {
  groups: [],
  currentGroup: null,
  groupMessages: {},
  isLoading: false,
  isSending: false,
  error: null,
  typingUsers: {}
}

const groupSlice = createSlice({
  name: 'group',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
    setCurrentGroup: (state, action) => {
      state.currentGroup = action.payload
    },
    addGroupMessage: (state, action) => {
      const { groupId, message } = action.payload
      
      if (!state.groupMessages[groupId]) {
        state.groupMessages[groupId] = []
      }
      
      // Add message if it doesn't exist
      const messageExists = state.groupMessages[groupId].some(msg => msg.id === message.id)
      if (!messageExists) {
        state.groupMessages[groupId].push(message)
      }
      
      // Update group's last message
      const groupIndex = state.groups.findIndex(g => g.id === groupId)
      if (groupIndex !== -1) {
        state.groups[groupIndex].messages = [message]
      }
    },
    setGroupTypingUser: (state, action) => {
      const { groupId, userId, username, isTyping } = action.payload
      
      if (!state.typingUsers[groupId]) {
        state.typingUsers[groupId] = {}
      }
      
      if (isTyping) {
        state.typingUsers[groupId][userId] = username
      } else {
        delete state.typingUsers[groupId][userId]
      }
    },
    updateGroupMembers: (state, action) => {
      const { groupId, members } = action.payload
      const groupIndex = state.groups.findIndex(g => g.id === groupId)
      if (groupIndex !== -1) {
        state.groups[groupIndex].members = members
      }
      if (state.currentGroup?.id === groupId) {
        state.currentGroup.members = members
      }
    },
    removeGroupFromList: (state, action) => {
      const groupId = action.payload
      state.groups = state.groups.filter(g => g.id !== groupId)
      if (state.currentGroup?.id === groupId) {
        state.currentGroup = null
      }
      delete state.groupMessages[groupId]
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createGroup.pending, (state) => {
        state.isLoading = true
        state.error = null
      })
      .addCase(createGroup.fulfilled, (state, action) => {
        state.isLoading = false
        state.groups.unshift(action.payload)
      })
      .addCase(createGroup.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(getUserGroups.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getUserGroups.fulfilled, (state, action) => {
        state.isLoading = false
        state.groups = action.payload
      })
      .addCase(getUserGroups.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(getGroupById.fulfilled, (state, action) => {
        state.currentGroup = action.payload
      })
      .addCase(getGroupMessages.pending, (state) => {
        state.isLoading = true
      })
      .addCase(getGroupMessages.fulfilled, (state, action) => {
        state.isLoading = false
        const { groupId, messages, pagination } = action.payload
        
        if (!state.groupMessages[groupId]) {
          state.groupMessages[groupId] = []
        }
        
        if (pagination.page === 1) {
          state.groupMessages[groupId] = messages
        } else {
          state.groupMessages[groupId] = [...messages, ...state.groupMessages[groupId]]
        }
      })
      .addCase(getGroupMessages.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
      })
      .addCase(sendGroupMessage.pending, (state) => {
        state.isSending = true
      })
      .addCase(sendGroupMessage.fulfilled, (state, action) => {
        state.isSending = false
        // Message is added via socket event
      })
      .addCase(sendGroupMessage.rejected, (state, action) => {
        state.isSending = false
        state.error = action.payload
      })
      .addCase(addMember.fulfilled, (state, action) => {
        groupSlice.caseReducers.updateGroupMembers(state, action)
      })
      .addCase(removeMember.fulfilled, (state, action) => {
        groupSlice.caseReducers.updateGroupMembers(state, action)
      })
      .addCase(leaveGroup.fulfilled, (state, action) => {
        groupSlice.caseReducers.removeGroupFromList(state, { payload: action.payload.groupId })
      })
  }
})

export const {
  clearError,
  setCurrentGroup,
  addGroupMessage,
  setGroupTypingUser,
  updateGroupMembers,
  removeGroupFromList
} = groupSlice.actions

// Additional actions
export const clearCurrentGroup = () => (dispatch) => {
  dispatch(setCurrentGroup(null))
}

export default groupSlice.reducer
