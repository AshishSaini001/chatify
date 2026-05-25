import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  sidebarOpen: true,
  theme: 'dark',
  showCreateGroupModal: false,
  showProfileModal: false,
  showSettingsModal: false,
  showEmojiPicker: false,
  showFileUpload: false,
  currentEmojiMessageId: null,
  notifications: [],
  searchQuery: '',
  searchResults: [],
  isSearching: false,
  activeTab: 'chats', // 'chats' or 'groups'
  unreadChats: {},
  unreadGroups: {}
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    toggleTheme: (state) => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark'
    },
    setTheme: (state, action) => {
      state.theme = action.payload
    },
    toggleCreateGroupModal: (state) => {
      state.showCreateGroupModal = !state.showCreateGroupModal
    },
    setCreateGroupModal: (state, action) => {
      state.showCreateGroupModal = action.payload
    },
    toggleProfileModal: (state) => {
      state.showProfileModal = !state.showProfileModal
    },
    setProfileModal: (state, action) => {
      state.showProfileModal = action.payload
    },
    toggleSettingsModal: (state) => {
      state.showSettingsModal = !state.showSettingsModal
    },
    setSettingsModal: (state, action) => {
      state.showSettingsModal = action.payload
    },
    toggleEmojiPicker: (state, action) => {
      const messageId = action.payload
      if (state.currentEmojiMessageId === messageId) {
        state.showEmojiPicker = false
        state.currentEmojiMessageId = null
      } else {
        state.showEmojiPicker = true
        state.currentEmojiMessageId = messageId
      }
    },
    setEmojiPicker: (state, action) => {
      const { show, messageId } = action.payload
      state.showEmojiPicker = show
      state.currentEmojiMessageId = messageId
    },
    toggleFileUpload: (state) => {
      state.showFileUpload = !state.showFileUpload
    },
    setFileUpload: (state, action) => {
      state.showFileUpload = action.payload
    },
    addNotification: (state, action) => {
      const notification = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        ...action.payload
      }
      state.notifications.unshift(notification)
      
      // Keep only last 50 notifications
      if (state.notifications.length > 50) {
        state.notifications = state.notifications.slice(0, 50)
      }
    },
    removeNotification: (state, action) => {
      const notificationId = action.payload
      state.notifications = state.notifications.filter(n => n.id !== notificationId)
    },
    clearNotifications: (state) => {
      state.notifications = []
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload
    },
    setSearchResults: (state, action) => {
      state.searchResults = action.payload
    },
    setIsSearching: (state, action) => {
      state.isSearching = action.payload
    },
    setActiveTab: (state, action) => {
      state.activeTab = action.payload
    },
    setUnreadChats: (state, action) => {
      state.unreadChats = action.payload
    },
    updateUnreadChat: (state, action) => {
      const { chatId, count } = action.payload
      state.unreadChats[chatId] = count
    },
    setUnreadGroups: (state, action) => {
      state.unreadGroups = action.payload
    },
    updateUnreadGroup: (state, action) => {
      const { groupId, count } = action.payload
      state.unreadGroups[groupId] = count
    }
  }
})

export const {
  toggleSidebar,
  setSidebarOpen,
  toggleTheme,
  setTheme,
  toggleCreateGroupModal,
  setCreateGroupModal,
  toggleProfileModal,
  setProfileModal,
  toggleSettingsModal,
  setSettingsModal,
  toggleEmojiPicker,
  setEmojiPicker,
  toggleFileUpload,
  setFileUpload,
  addNotification,
  removeNotification,
  clearNotifications,
  setSearchQuery,
  setSearchResults,
  setIsSearching,
  setActiveTab,
  setUnreadChats,
  updateUnreadChat,
  setUnreadGroups,
  updateUnreadGroup
} = uiSlice.actions

export default uiSlice.reducer
