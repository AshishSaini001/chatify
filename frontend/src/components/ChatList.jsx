import React, { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { FiSearch, FiMessageSquare, FiUsers, FiPlus, FiSettings, FiUser } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { setActiveTab } from '../store/slices/uiSlice'
import { setCurrentChat } from '../store/slices/chatSlice'
import { setCurrentGroup } from '../store/slices/groupSlice'
import { toggleCreateGroupModal } from '../store/slices/uiSlice'
import { getUsers } from '../store/slices/userSlice'

const ChatList = ({ onConversationSelect }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { chatList, currentChat, onlineUsers: chatOnlineUsers } = useSelector(state => state.chat)
  const { groups, currentGroup } = useSelector(state => state.group)
  const { users } = useSelector(state => state.user)
  const { user: currentUser } = useSelector(state => state.auth)
  const { activeTab } = useSelector(state => state.ui)
  const [searchQuery, setSearchQuery] = useState('')
  const onlineUserIds = new Set(chatOnlineUsers.map(user => user.id))

  const isUserOnline = (userId) => onlineUserIds.has(userId)

  useEffect(() => {
    // Fetch all users when component mounts
    console.log('Fetching users...')
    dispatch(getUsers({})).unwrap().then((result) => {
      console.log('Users fetched:', result)
    }).catch((error) => {
      console.error('Failed to fetch users:', error)
    })
  }, [dispatch])

  // Combine existing chats with all users for discovery
  const allUsers = users.filter(user => {
    // Exclude current user and users already in chatList
    const shouldExclude = !currentUser || user.id === currentUser.id || 
                         chatList.some(chat => chat.user.id === user.id)
    
    if (shouldExclude) {
      console.log(`Excluding user ${user.username} (${user.id}):`, {
        noCurrentUser: !currentUser,
        isCurrentUser: currentUser && user.id === currentUser.id,
        inChatList: chatList.some(chat => chat.user.id === user.id)
      })
    }
    
    return !shouldExclude
  })

  console.log('Current user:', currentUser)
  console.log('All users from Redux:', users)
  console.log('Filtered users for display:', allUsers)
  console.log('Chat list:', chatList)

  const filteredChats = chatList.filter(chat =>
    chat.user.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredUsers = allUsers.filter(user =>
    user.username.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const filteredGroups = groups.filter(group =>
    group.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleChatSelect = (chat) => {
    dispatch(setCurrentChat(chat.user))
    dispatch(setCurrentGroup(null))
    onConversationSelect?.()
  }

  const handleUserSelect = (user) => {
    console.log('Selected user:', user)
    // Create a new chat object for the selected user
    const newChat = {
      user,
      lastMessage: null,
      unreadCount: 0
    }
    console.log('Setting current chat to:', user)
    dispatch(setCurrentChat(user))
    dispatch(setCurrentGroup(null))
    onConversationSelect?.()
  }

  const handleGroupSelect = (group) => {
    dispatch(setCurrentGroup(group))
    dispatch(setCurrentChat(null))
    onConversationSelect?.()
  }

  return (
    <div className="flex flex-col h-full bg-primary-50">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-primary-200">
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-xl font-semibold text-primary-900">Messages</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => dispatch(toggleCreateGroupModal())}
              className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
            >
              <FiPlus className="w-5 h-5 text-primary-700" />
            </button>
            <button
              onClick={() => navigate('/settings')}
              className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
              aria-label="Open settings"
            >
              <FiSettings className="w-5 h-5 text-primary-700" />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-500" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-primary pl-10 w-full text-sm"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-primary-200">
        <button
          onClick={() => dispatch(setActiveTab('chats'))}
          className={`flex-1 py-3 px-4 flex items-center justify-center space-x-2 transition-colors ${
            activeTab === 'chats'
              ? 'text-accent-100 border-b-2 border-accent-100'
              : 'text-primary-600 hover:text-primary-900'
          }`}
        >
          <FiMessageSquare className="w-4 h-4" />
          <span>Chats</span>
        </button>
        <button
          onClick={() => dispatch(setActiveTab('groups'))}
          className={`flex-1 py-3 px-4 flex items-center justify-center space-x-2 transition-colors ${
            activeTab === 'groups'
              ? 'text-accent-100 border-b-2 border-accent-100'
              : 'text-primary-600 hover:text-primary-900'
          }`}
        >
          <FiUsers className="w-4 h-4" />
          <span>Groups</span>
        </button>
      </div>

      {/* Chat List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {activeTab === 'chats' ? (
          <div className="space-y-1">
            {/* Existing Chats */}
            {filteredChats.length > 0 && (
              <>
                <div className="px-4 py-2 text-xs font-medium text-primary-600 uppercase tracking-wider">
                  Recent Chats
                </div>
                {filteredChats.map((chat) => (
                  <motion.div
                    key={chat.user.id}
                    whileHover={{ backgroundColor: 'rgba(148, 163, 184, 0.1)' }}
                    onClick={() => handleChatSelect(chat)}
                    className={`p-4 cursor-pointer transition-colors ${
                      currentChat?.id === chat.user.id ? 'bg-primary-200' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="w-12 h-12 bg-primary-300 rounded-full flex items-center justify-center">
                          {chat.user.avatar ? (
                            <img
                              src={chat.user.avatar}
                              alt={chat.user.username}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <FiUser className="w-6 h-6 text-primary-600" />
                          )}
                        </div>
                        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-primary-50 ${
                          isUserOnline(chat.user.id) ? 'bg-success' : 'bg-primary-400'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-primary-900 truncate">
                            {chat.user.username}
                          </p>
                          <span className="text-xs text-primary-500">
                            {chat.lastMessage?.createdAt &&
                              new Date(chat.lastMessage.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                          </span>
                        </div>
                        <p className="text-sm text-primary-600 truncate">
                          {chat.lastMessage?.content || 'No messages yet'}
                        </p>
                      </div>
                      {chat.unreadCount > 0 && (
                        <div className="bg-accent-50 text-accent-900 text-xs rounded-full w-5 h-5 flex items-center justify-center">
                          {chat.unreadCount}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </>
            )}

            {/* Available Users */}
            {filteredUsers.length > 0 && (
              <>
                {filteredChats.length > 0 && (
                  <div className="px-4 py-2 text-xs font-medium text-primary-600 uppercase tracking-wider">
                    Start New Chat
                  </div>
                )}
                {filteredUsers.map((user) => (
                  <motion.div
                    key={user.id}
                    whileHover={{ backgroundColor: 'rgba(148, 163, 184, 0.1)' }}
                    onClick={() => handleUserSelect(user)}
                    className={`p-4 cursor-pointer transition-colors hover:bg-primary-200 ${
                      currentChat?.id === user.id ? 'bg-primary-200' : ''
                    }`}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="relative">
                        <div className="w-12 h-12 bg-primary-300 rounded-full flex items-center justify-center">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.username}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <FiUser className="w-6 h-6 text-primary-600" />
                          )}
                        </div>
                        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-primary-50 ${
                          isUserOnline(user.id) ? 'bg-success' : 'bg-primary-400'
                        }`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-primary-900 truncate">
                            {user.username}
                          </p>
                          <span className="text-xs text-primary-500">
                            {isUserOnline(user.id) ? 'Active' : `Last seen ${new Date(user.lastSeen).toLocaleDateString()}`}
                          </span>
                        </div>
                        <p className="text-sm text-primary-600">
                          Click to start chatting
                        </p>
                      </div>
                      <div className="bg-accent-50 text-accent-900 text-xs rounded px-2 py-1">
                        New
                      </div>
                    </div>
                  </motion.div>
                ))}
              </>
            )}

            {/* Empty State */}
            {filteredChats.length === 0 && filteredUsers.length === 0 && (
              <div className="p-8 text-center text-primary-600">
                <FiMessageSquare className="w-12 h-12 mx-auto mb-3 text-primary-400" />
                <p>No conversations yet</p>
                <p className="text-sm mt-1">Start a new chat to see it here</p>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-1">
            {filteredGroups.length === 0 ? (
              <div className="p-8 text-center text-primary-600">
                <FiUsers className="w-12 h-12 mx-auto mb-3 text-primary-400" />
                <p>No groups yet</p>
                <p className="text-sm mt-1">Create or join a group to see it here</p>
              </div>
            ) : (
              filteredGroups.map((group) => (
                <motion.div
                  key={group.id}
                  whileHover={{ backgroundColor: 'rgba(148, 163, 184, 0.1)' }}
                  onClick={() => handleGroupSelect(group)}
                  className={`p-4 cursor-pointer transition-colors ${
                    currentGroup?.id === group.id ? 'bg-primary-200' : ''
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-accent-50 rounded-full flex items-center justify-center">
                      {group.avatar ? (
                        <img
                          src={group.avatar}
                          alt={group.name}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <FiUsers className="w-6 h-6 text-accent-100" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-primary-900 truncate">
                          {group.name}
                        </p>
                        <span className="text-xs text-primary-500">
                          {group.messages?.length > 0 &&
                            new Date(group.messages[0].createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                        </span>
                      </div>
                      <p className="text-sm text-primary-600 truncate">
                        {group.messages?.length > 0
                          ? `${group.members.length} members • ${group.messages[0].content}`
                          : `${group.members.length} members • No messages yet`}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatList
