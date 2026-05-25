import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import { FiSend, FiPaperclip, FiSmile, FiMoreVertical, FiArrowLeft } from 'react-icons/fi'
import { sendMessage, getChatHistory } from '../store/slices/chatSlice'
import socketService from '../services/socketService'

const ChatWindow = ({ onBackToList }) => {
  const dispatch = useDispatch()
  const { currentChat, messages, isSending, typingUsers, onlineUsers } = useSelector(state => state.chat)
  const { user } = useSelector(state => state.auth)
  const [message, setMessage] = useState('')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const onlineUserIds = new Set(onlineUsers.map(onlineUser => onlineUser.id))

  const chatMessages = currentChat ? (messages[currentChat.id] || []) : []

  console.log('=== ChatWindow Debug ===')
  console.log('currentChat:', currentChat)
  console.log('currentChat.id:', currentChat?.id)
  console.log('chatMessages:', chatMessages)
  console.log('chatMessages.length:', chatMessages.length)
  console.log('full messages state:', messages)
  console.log('messages[currentChat.id]:', messages[currentChat?.id])
  console.log('========================')

  useEffect(() => {
    if (currentChat) {
      console.log('=== ChatWindow useEffect - Loading Chat History ===')
      console.log('Current chat:', currentChat)
      console.log('Current chat ID:', currentChat.id)
      
      // Always load chat history when a user is selected
      console.log('Loading chat history for user:', currentChat.id)
      dispatch(getChatHistory({ userId: currentChat.id }))
      
      socketService.joinRoom(currentChat.id)
      console.log('Joined socket room:', currentChat.id)
      console.log('=== End ChatWindow useEffect ===')
    }

    return () => {
      if (currentChat) {
        console.log('Leaving socket room:', currentChat.id)
        socketService.leaveRoom(currentChat.id)
      }
    }
  }, [currentChat, dispatch])

  // Also load chat history when component mounts if there's already a current chat
  useEffect(() => {
    console.log('=== Component Mount Check ===')
    console.log('currentChat:', currentChat)
    console.log('messages keys:', Object.keys(messages))
    console.log('messages length:', Object.keys(messages).length)
    
    if (currentChat && Object.keys(messages).length === 0) {
      console.log('=== Component Mount - Loading Initial Chat History ===')
      console.log('No messages found, loading history for:', currentChat.id)
      dispatch(getChatHistory({ userId: currentChat.id }))
        .then((result) => {
          console.log('getChatHistory dispatch result:', result)
        })
        .catch((error) => {
          console.error('getChatHistory dispatch error:', error)
        })
    } else if (currentChat) {
      console.log('Messages already exist, not reloading')
    }
    console.log('=== End Component Mount Check ===')
  }, [currentChat, messages, dispatch])

  useEffect(() => {
    scrollToBottom()
  }, [chatMessages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleSendMessage = async (e) => {
    e.preventDefault()
    
    console.log('handleSendMessage called!')
    console.log('Message:', message)
    console.log('CurrentChat:', currentChat)
    console.log('IsSending:', isSending)
    
    if (!message.trim() || !currentChat) return
    
    try {
      console.log('Sending message:', message)
      const result = await dispatch(sendMessage({ 
        receiverId: currentChat.id, 
        content: message.trim() 
      }))
      console.log('Message sent successfully:', result)
      setMessage('')
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleLoadChatHistory = () => {
    if (currentChat) {
      console.log('=== Manual Chat History Load ===')
      console.log('Loading history for:', currentChat.id)
      dispatch(getChatHistory({ userId: currentChat.id }))
    }
  }

  const handleTypingStart = () => {
    if (currentChat) {
      socketService.startTyping(currentChat.id)
    }
  }

  const handleTypingStop = () => {
    if (currentChat) {
      socketService.stopTyping(currentChat.id)
    }
  }

  const formatTime = (date) => {
    return new Date(date).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const isTyping = Object.keys(typingUsers).includes(currentChat?.id)
  const isCurrentChatOnline = currentChat ? onlineUserIds.has(currentChat.id) : false

  if (!currentChat) return null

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
            <div className="relative">
              <div className="w-10 h-10 bg-primary-300 rounded-full flex items-center justify-center">
                {currentChat.avatar ? (
                  <img
                    src={currentChat.avatar}
                    alt={currentChat.username}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <span className="text-primary-700 font-medium">
                    {currentChat.username.charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-primary-50 ${
                isCurrentChatOnline ? 'bg-success' : 'bg-primary-400'
              }`} />
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-primary-900">{currentChat.username}</h3>
              <p className="text-xs text-primary-600 truncate max-w-[10rem] sm:max-w-none">
                {isCurrentChatOnline ? 'Active now' : `Last seen ${new Date(currentChat.lastSeen).toLocaleString()}`}
              </p>
            </div>
          </div>
          <button className="p-2 hover:bg-primary-200 rounded-lg transition-colors">
            <FiMoreVertical className="w-5 h-5 text-primary-700" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 custom-scrollbar">
        <div className="space-y-4">
          {chatMessages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-primary-600">No messages yet. Start the conversation!</p>
              <p className="text-sm text-primary-500 mt-1">
                {currentChat ? `Chat with ${currentChat.username}` : 'Select a user to start chatting'}
              </p>
              {currentChat && (
                <button 
                  onClick={handleLoadChatHistory}
                  className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Load Chat History
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="text-xs text-primary-500 mb-2">
                Showing {chatMessages.length} messages
              </div>
              {chatMessages.map((message, index) => {
                console.log(`Rendering message ${index}:`, message)
                const senderId = message.senderId || message.sender?.id
                const isOwnMessage = senderId === user?.id
                return (
                  <div key={message.id} className={`flex ${
                    isOwnMessage ? 'justify-end' : 'justify-start'
                  }`}>
                    <div className={`max-w-[85%] sm:max-w-xs lg:max-w-md px-4 py-2 rounded-lg message-bubble ${
                      isOwnMessage 
                        ? 'bg-primary-600 text-white' 
                        : 'bg-primary-100 text-primary-900'
                    }`}>
                      <p className="text-sm">{message.content}</p>
                      <p className={`text-xs mt-1 ${
                        isOwnMessage ? 'text-primary-200' : 'text-primary-500'
                      }`}>
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                )
              })}
            </>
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
              placeholder="Type a message..."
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
    </div>
  )
}

export default ChatWindow
