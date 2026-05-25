import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSend, FiPaperclip, FiSmile, FiMoreVertical, FiUsers, FiUserPlus, FiTrash2, FiX, FiArrowLeft } from 'react-icons/fi'
import { sendGroupMessage, getGroupMessages, addMember } from '../store/slices/groupSlice'
import { getUsers } from '../store/slices/userSlice'
import socketService from '../services/socketService'

const GroupChatWindow = ({ onBackToList }) => {
  const dispatch = useDispatch()
  const { currentGroup, groupMessages, isSending, typingUsers } = useSelector(state => state.group)
  const { user } = useSelector(state => state.auth)
  const [message, setMessage] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showMemberList, setShowMemberList] = useState(false)
  const [showAddMemberModal, setShowAddMemberModal] = useState(false)
  const [selectedNewMembers, setSelectedNewMembers] = useState([])
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  // Get all users for adding to group
  const { users } = useSelector(state => state.user)

  const messages = groupMessages[currentGroup?.id] || []

  useEffect(() => {
    if (currentGroup) {
      console.log('=== GroupChatWindow useEffect - Loading Group Messages ===')
      console.log('Current group:', currentGroup)
      console.log('Loading messages for group:', currentGroup.id)
      
      dispatch(getGroupMessages({ groupId: currentGroup.id }))
      socketService.joinGroup(currentGroup.id)
      console.log('Joined group room:', currentGroup.id)
      console.log('=== End GroupChatWindow useEffect ===')
    }

    return () => {
      if (currentGroup) {
        console.log('Leaving group room:', currentGroup.id)
        socketService.leaveGroup(currentGroup.id)
      }
    }
  }, [currentGroup, dispatch])

  // Also load group messages when component mounts if there's already a current group
  useEffect(() => {
    if (currentGroup && Object.keys(groupMessages).length === 0) {
      console.log('=== Group Component Mount - Loading Initial Group Messages ===')
      console.log('No group messages found, loading history for:', currentGroup.id)
      dispatch(getGroupMessages({ groupId: currentGroup.id }))
    }
  }, [currentGroup, groupMessages, dispatch])

  // Load all users when component mounts
  useEffect(() => {
    dispatch(getUsers({}))
  }, [dispatch])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    
    if (!message.trim() || !currentGroup || isSending) return

    const tempMessage = message.trim()
    setMessage('')

    try {
      await dispatch(sendGroupMessage({
        groupId: currentGroup.id,
        content: tempMessage
      })).unwrap()
    } catch (error) {
      console.error('Failed to send group message:', error)
      setMessage(tempMessage) // Restore message on error
    }
  }

  const handleLoadGroupMessages = () => {
    if (currentGroup) {
      console.log('=== Manual Group Messages Load ===')
      console.log('Loading messages for group:', currentGroup.id)
      dispatch(getGroupMessages({ groupId: currentGroup.id }))
    }
  }

  const handleDeleteGroup = async () => {
    if (currentGroup && confirm(`Are you sure you want to delete "${currentGroup.name}"? This action cannot be undone.`)) {
      try {
        // We'll need to implement this in the backend and frontend
        console.log('Delete group functionality not yet implemented')
        alert('Delete group functionality coming soon!')
      } catch (error) {
        console.error('Failed to delete group:', error)
      }
    }
  }

  const handleAddMember = () => {
    setShowAddMemberModal(true)
  }

  const handleToggleNewMember = (userId) => {
    setSelectedNewMembers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleConfirmAddMembers = async () => {
    if (selectedNewMembers.length === 0) {
      alert('Please select at least one member to add')
      return
    }

    try {
      await dispatch(addMember({
        groupId: currentGroup.id,
        userIds: selectedNewMembers
      })).unwrap()
      
      setSelectedNewMembers([])
      setShowAddMemberModal(false)
      alert('Members added successfully!')
    } catch (error) {
      console.error('Failed to add members:', error)
      alert('Failed to add members. Please try again.')
    }
  }

  const handleTypingStart = () => {
    if (currentGroup) {
      socketService.startGroupTyping(currentGroup.id)
    }
  }

  const handleTypingStop = () => {
    if (currentGroup) {
      socketService.stopGroupTyping(currentGroup.id)
    }
  }

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const groupTypingUsers = typingUsers[currentGroup?.id] || {}
  const isTyping = Object.keys(groupTypingUsers).length > 0

  if (!currentGroup) return null

  return (
    <div className="flex flex-col h-full min-h-0 bg-primary-50">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-primary-200 bg-primary-50">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              type="button"
              onClick={onBackToList}
              className="md:hidden p-2 -ml-1 hover:bg-primary-200 rounded-lg transition-colors"
              aria-label="Back to conversations"
            >
              <FiArrowLeft className="w-5 h-5 text-primary-700" />
            </button>
            <div className="w-10 h-10 bg-accent-50 rounded-full flex items-center justify-center">
              {currentGroup.avatar ? (
                <img
                  src={currentGroup.avatar}
                  alt={currentGroup.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <FiUsers className="w-5 h-5 text-accent-100" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-primary-900">{currentGroup.name}</h3>
              <p className="text-xs text-primary-600 truncate max-w-[10rem] sm:max-w-none">
                {currentGroup.members?.length || 0} members
                {isTyping && ' • Someone is typing...'}
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowMemberList(!showMemberList)}
              className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
            >
              <FiUsers className="w-5 h-5 text-primary-700" />
            </button>
            <button 
              onClick={handleAddMember}
              className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
              title="Add Members"
            >
              <FiUserPlus className="w-5 h-5 text-primary-700" />
            </button>
            <button 
              onClick={handleDeleteGroup}
              className="p-2 hover:bg-red-100 rounded-lg transition-colors text-red-600"
              title="Delete Group"
            >
              <FiTrash2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Member List Sidebar */}
      <AnimatePresence>
        {showMemberList && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '250px', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="border-r border-primary-200 bg-primary-100 overflow-hidden"
          >
            <div className="p-4">
              <h4 className="font-semibold text-primary-900 mb-3">Group Members</h4>
              <div className="space-y-2">
                {currentGroup.members?.map((member) => (
                  <div key={member.user.id} className="flex items-center space-x-2">
                    <div className="w-8 h-8 bg-primary-300 rounded-full flex items-center justify-center">
                      {member.user.avatar ? (
                        <img
                          src={member.user.avatar}
                          alt={member.user.username}
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span className="text-xs text-primary-700 font-medium">
                          {member.user.username.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-primary-900 truncate">
                        {member.user.username}
                      </p>
                      <p className="text-xs text-primary-600 capitalize">
                        {member.role.toLowerCase()}
                      </p>
                    </div>
                    <div className={`w-2 h-2 rounded-full ${
                      member.user.status === 'online' ? 'bg-success' : 'bg-primary-400'
                    }`} />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 custom-scrollbar">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <FiUsers className="w-12 h-12 mx-auto mb-3 text-primary-400" />
              <p className="text-primary-600">No messages in this group yet.</p>
              <p className="text-sm text-primary-500 mt-1">Start the conversation!</p>
              {currentGroup && (
                <button 
                  onClick={handleLoadGroupMessages}
                  className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Load Group Messages
                </button>
              )}
            </div>
          ) : (
            messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] sm:max-w-xs lg:max-w-md px-4 py-2 rounded-lg message-bubble ${
                  msg.senderId === user.id 
                    ? 'bg-primary-600 text-white' 
                    : 'bg-primary-100 text-primary-900'
                }`}>
                  {msg.senderId !== user.id && (
                    <p className="text-xs text-primary-600 mb-1">
                      {msg.sender.username}
                    </p>
                  )}
                  <p className="text-sm">{msg.content}</p>
                  <p className={`text-xs mt-1 ${
                    msg.senderId === user.id ? 'text-accent-200' : 'text-primary-600'
                  }`}>
                    {formatTime(msg.createdAt)}
                    {msg.isEdited && ' (edited)'}
                  </p>
                </div>
              </motion.div>
            ))
          )}
          
          {/* Typing Indicator */}
          <AnimatePresence>
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex justify-start"
              >
                <div className="message-bubble-received">
                  <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="p-3 sm:p-4 border-t border-primary-200 bg-primary-50">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <button
            type="button"
            className="shrink-0 p-2 hover:bg-primary-200 rounded-lg transition-colors"
          >
            <FiPaperclip className="w-5 h-5 text-primary-700" />
          </button>
          
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onFocus={handleTypingStart}
              onBlur={handleTypingStop}
              placeholder={`Message ${currentGroup.name}...`}
              className="input-primary w-full pr-10"
              disabled={isSending}
            />
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:bg-primary-200 rounded transition-colors"
            >
              <FiSmile className="w-5 h-5 text-primary-600" />
            </button>
          </div>
          
          <button
            type="submit"
            disabled={!message.trim() || isSending}
            className="btn-primary p-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? (
              <div className="spinner w-5 h-5"></div>
            ) : (
              <FiSend className="w-5 h-5" />
            )}
          </button>
        </form>
      </div>

      {/* Add Member Modal */}
      <AnimatePresence>
        {showAddMemberModal && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-50"
              onClick={() => setShowAddMemberModal(false)}
            />
            
            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div 
                className="bg-primary-50 rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-primary-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-accent-50 rounded-full flex items-center justify-center">
                      <FiUserPlus className="w-5 h-5 text-accent-100" />
                    </div>
                    <h2 className="text-xl font-semibold text-primary-900">
                      Add Members to {currentGroup?.name}
                    </h2>
                  </div>
                  <button
                    onClick={() => setShowAddMemberModal(false)}
                    className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
                  >
                    <FiX className="w-5 h-5 text-primary-700" />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                  {/* Available Users */}
                  <div>
                    <label className="block text-sm font-medium text-primary-700 mb-2">
                      Select Members ({selectedNewMembers.length} selected)
                    </label>
                    <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2">
                      {users
                        .filter(availableUser => 
                          availableUser.id !== user?.id && // Exclude current user
                          !currentGroup?.members?.some(member => member.user.id === availableUser.id) // Exclude existing members
                        )
                        .map((availableUser) => (
                          <div
                            key={availableUser.id}
                            onClick={() => handleToggleNewMember(availableUser.id)}
                            className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                              selectedNewMembers.includes(availableUser.id)
                                ? 'bg-accent-50 border border-accent-100'
                                : 'bg-primary-100 hover:bg-primary-200 border border-transparent'
                            }`}
                          >
                            <div className="w-8 h-8 bg-primary-300 rounded-full flex items-center justify-center">
                              {availableUser.avatar ? (
                                <img
                                  src={availableUser.avatar}
                                  alt={availableUser.username}
                                  className="w-full h-full rounded-full object-cover"
                                />
                              ) : (
                                <span className="text-xs font-medium text-primary-700">
                                  {availableUser.username.charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-primary-900">
                                {availableUser.username}
                              </p>
                              <p className="text-xs text-primary-600 capitalize">
                                {availableUser.status}
                              </p>
                            </div>
                            {selectedNewMembers.includes(availableUser.id) && (
                              <div className="w-5 h-5 bg-accent-100 rounded-full flex items-center justify-center">
                                <FiUserPlus className="w-3 h-3 text-accent-100" />
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end space-x-3 p-6 border-t border-primary-200">
                  <button
                    onClick={() => setShowAddMemberModal(false)}
                    className="px-4 py-2 text-primary-700 hover:bg-primary-200 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmAddMembers}
                    disabled={selectedNewMembers.length === 0}
                    className="px-4 py-2 bg-accent-100 text-accent-100 rounded-lg hover:bg-accent-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                  >
                    <FiUserPlus className="w-4 h-4" />
                    <span>Add Members</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}

export default GroupChatWindow
