import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiUsers, FiPlus } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { toggleCreateGroupModal } from '../store/slices/uiSlice'
import { createGroup } from '../store/slices/groupSlice'

const CreateGroupModal = () => {
  const dispatch = useDispatch()
  const { showCreateGroupModal } = useSelector(state => state.ui)
  const { users } = useSelector(state => state.user)
  const { user: currentUser } = useSelector(state => state.auth)
  
  const [groupName, setGroupName] = useState('')
  const [selectedUsers, setSelectedUsers] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const handleUserToggle = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    )
  }

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedUsers.length === 0) {
      alert('Please enter a group name and select at least one member')
      return
    }

    setIsLoading(true)
    try {
      await dispatch(createGroup({
        name: groupName.trim(),
        memberIds: [...selectedUsers]
      })).unwrap()
      
      // Reset form and close modal
      setGroupName('')
      setSelectedUsers([])
      dispatch(toggleCreateGroupModal())
    } catch (error) {
      console.error('Failed to create group:', error)
      alert('Failed to create group. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    if (!isLoading) {
      setGroupName('')
      setSelectedUsers([])
      dispatch(toggleCreateGroupModal())
    }
  }

  const availableUsers = users.filter(user => user.id !== currentUser.id)

  return (
    <AnimatePresence>
      {showCreateGroupModal && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 z-50"
            onClick={handleClose}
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
                    <FiUsers className="w-5 h-5 text-accent-100" />
                  </div>
                  <h2 className="text-xl font-semibold text-primary-900">
                    Create New Group
                  </h2>
                </div>
                <button
                  onClick={handleClose}
                  disabled={isLoading}
                  className="p-2 hover:bg-primary-200 rounded-lg transition-colors disabled:opacity-50"
                >
                  <FiX className="w-5 h-5 text-primary-700" />
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-4">
                {/* Group Name */}
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">
                    Group Name
                  </label>
                  <input
                    type="text"
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="Enter group name"
                    className="input-primary w-full"
                    disabled={isLoading}
                  />
                </div>

                {/* Select Members */}
                <div>
                  <label className="block text-sm font-medium text-primary-700 mb-2">
                    Select Members ({selectedUsers.length} selected)
                  </label>
                  <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2">
                    {availableUsers.map((user) => (
                      <div
                        key={user.id}
                        onClick={() => handleUserToggle(user.id)}
                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedUsers.includes(user.id)
                            ? 'bg-accent-50 border border-accent-100'
                            : 'bg-primary-100 hover:bg-primary-200 border border-transparent'
                        }`}
                      >
                        <div className="w-8 h-8 bg-primary-300 rounded-full flex items-center justify-center">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.username}
                              className="w-full h-full rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-xs font-medium text-primary-700">
                              {user.username.charAt(0).toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium text-primary-900">
                            {user.username}
                          </p>
                          <p className="text-xs text-primary-600 capitalize">
                            {user.status}
                          </p>
                        </div>
                        {selectedUsers.includes(user.id) && (
                          <div className="w-5 h-5 bg-accent-100 rounded-full flex items-center justify-center">
                            <FiPlus className="w-3 h-3 text-accent-100 transform rotate-45" />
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
                  onClick={handleClose}
                  disabled={isLoading}
                  className="px-4 py-2 text-primary-700 hover:bg-primary-200 rounded-lg transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGroup}
                  disabled={isLoading || !groupName.trim() || selectedUsers.length === 0}
                  className="px-4 py-2 bg-accent-100 text-accent-100 rounded-lg hover:bg-accent-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-accent-100 border-t-transparent rounded-full animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <FiPlus className="w-4 h-4" />
                      <span>Create Group</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default CreateGroupModal
