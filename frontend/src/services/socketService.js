import { io } from 'socket.io-client'
import { store } from '../store/store'
import { 
  addMessage, 
  updateMessage, 
  removeMessage, 
  setTypingUser, 
  setOnlineUsers,
  incrementUnreadCount 
} from '../store/slices/chatSlice'
import { 
  addGroupMessage, 
  setGroupTypingUser,
  updateGroupMembers,
  removeGroupFromList
} from '../store/slices/groupSlice'
import { addNotification } from '../store/slices/uiSlice'
import { updateUserStatus as updateAuthStatus } from '../store/slices/authSlice'

class SocketService {
  constructor() {
    this.socket = null
    this.connected = false
  }

  // Initialize socket connection
  connect(token) {
    if (this.socket && this.connected) {
      return
    }

    this.socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: {
        token
      },
      transports: ['websocket', 'polling']
    })

    this.setupEventListeners()
  }

  // Disconnect socket
  disconnect() {
    if (this.socket) {
      this.socket.disconnect()
      this.socket = null
      this.connected = false
    }
  }

  // Setup all event listeners
  setupEventListeners() {
    // Connection events
    this.socket.on('connect', () => {
      console.log('Connected to server')
      this.connected = true
      store.dispatch(updateAuthStatus('online'))
    })

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server')
      this.connected = false
      store.dispatch(updateAuthStatus('offline'))
    })

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error)
      this.connected = false
    })

    // Chat events
    this.socket.on('new_message', (data) => {
      console.log('Socket received new_message:', data)
      store.dispatch(addMessage({ message: data }))
      
      // Show notification if not in current chat
      const state = store.getState()
      if (state.chat.currentChat?.id !== data.senderId) {
        store.dispatch(incrementUnreadCount())
        store.dispatch(addNotification({
          type: 'message',
          title: `New message from ${data.sender.username}`,
          message: data.content,
          data: { userId: data.senderId }
        }))
      }
    })

    this.socket.on('message_edited', (data) => {
      store.dispatch(updateMessage(data))
    })

    this.socket.on('message_deleted', (data) => {
      store.dispatch(removeMessage(data))
    })

    this.socket.on('user_typing', (data) => {
      store.dispatch(setTypingUser(data))
    })

    this.socket.on('messages_read', (data) => {
      // Handle read receipts
      console.log('Messages read by:', data)
    })

    // Group events
    this.socket.on('new_group_message', (data) => {
      store.dispatch(addGroupMessage({ 
        groupId: data.groupId, 
        message: data 
      }))
      
      // Show notification if not in current group
      const state = store.getState()
      if (state.group.currentGroup?.id !== data.groupId) {
        store.dispatch(addNotification({
          type: 'group_message',
          title: `New message in group`,
          message: `${data.sender.username}: ${data.content}`,
          data: { groupId: data.groupId }
        }))
      }
    })

    this.socket.on('group_user_typing', (data) => {
      store.dispatch(setGroupTypingUser(data))
    })

    this.socket.on('members_added', (data) => {
      store.dispatch(updateGroupMembers(data))
      store.dispatch(addNotification({
        type: 'group_update',
        title: 'Members added',
        message: `${data.addedBy.username} added ${data.members.length} members to the group`,
        data: { groupId: data.groupId }
      }))
    })

    this.socket.on('member_removed', (data) => {
      store.dispatch(updateGroupMembers(data))
      
      // If current user was removed, leave the group
      const state = store.getState()
      if (data.removedUser.id === state.auth.user.id) {
        store.dispatch(removeGroupFromList(data.groupId))
        store.dispatch(addNotification({
          type: 'group_update',
          title: 'Removed from group',
          message: 'You have been removed from the group',
          data: { groupId: data.groupId }
        }))
      } else {
        store.dispatch(addNotification({
          type: 'group_update',
          title: 'Member removed',
          message: `${data.removedUser.username} was removed from the group`,
          data: { groupId: data.groupId }
        }))
      }
    })

    this.socket.on('member_role_updated', (data) => {
      store.dispatch(updateGroupMembers(data))
      store.dispatch(addNotification({
        type: 'group_update',
        title: 'Role updated',
        message: `${data.user.username}'s role was updated to ${data.newRole}`,
        data: { groupId: data.groupId }
      }))
    })

    this.socket.on('member_left', (data) => {
      store.dispatch(updateGroupMembers(data))
      store.dispatch(addNotification({
        type: 'group_update',
        title: 'Member left',
        message: `${data.user.username} left the group`,
        data: { groupId: data.groupId }
      }))
    })

    // User status events
    this.socket.on('online_users', (data) => {
      store.dispatch(setOnlineUsers(data))

      const state = store.getState()
      const currentUserId = state.auth.user?.id
      if (currentUserId) {
        const isCurrentUserOnline = (data?.users || []).some(user => user.id === currentUserId)
        store.dispatch(updateAuthStatus(isCurrentUserOnline ? 'online' : 'offline'))
      }
    })
  }

  // Emit events
  joinRoom(userId) {
    if (this.socket && this.connected) {
      this.socket.emit('join_room', { userId })
    }
  }

  leaveRoom(userId) {
    if (this.socket && this.connected) {
      this.socket.emit('leave_room', { userId })
    }
  }

  startTyping(receiverId) {
    if (this.socket && this.connected) {
      this.socket.emit('typing_start', { receiverId })
    }
  }

  stopTyping(receiverId) {
    if (this.socket && this.connected) {
      this.socket.emit('typing_stop', { receiverId })
    }
  }

  markMessagesRead(senderId) {
    if (this.socket && this.connected) {
      this.socket.emit('mark_messages_read', { senderId })
    }
  }

  joinGroup(groupId) {
    if (this.socket && this.connected) {
      this.socket.emit('join_group', { groupId })
    }
  }

  leaveGroup(groupId) {
    if (this.socket && this.connected) {
      this.socket.emit('leave_group', { groupId })
    }
  }

  startGroupTyping(groupId) {
    if (this.socket && this.connected) {
      this.socket.emit('group_typing_start', { groupId })
    }
  }

  stopGroupTyping(groupId) {
    if (this.socket && this.connected) {
      this.socket.emit('group_typing_stop', { groupId })
    }
  }
}

// Create singleton instance
const socketService = new SocketService()

export default socketService
