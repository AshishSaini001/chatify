import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { FiMenu, FiX, FiMessageSquare, FiUsers, FiSettings, FiLogOut, FiUser } from 'react-icons/fi'
import { toggleSidebar } from '../store/slices/uiSlice'
import { logout } from '../store/slices/authSlice'
import { useNavigate } from 'react-router-dom'

const Sidebar = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { sidebarOpen } = useSelector(state => state.ui)
  const { user } = useSelector(state => state.auth)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/login')
  }

  const handleProfile = () => {
    navigate('/profile')
  }

  const handleSettings = () => {
    navigate('/settings')
  }

  return (
    <motion.div
      initial={{ x: -250 }}
      animate={{ x: sidebarOpen ? 0 : -250 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
      className="fixed left-0 top-0 h-full bg-primary-900 text-primary-100 z-50 w-[min(85vw,250px)]"
      style={{ width: 'var(--sidebar-width, 250px)' }}
    >
      {/* Sidebar Header */}
      <div className="p-4 border-b border-primary-800">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-accent-50 rounded-full flex items-center justify-center">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <FiUser className="w-5 h-5 text-accent-100" />
              )}
            </div>
            <div>
              <h3 className="font-semibold text-primary-100">{user?.username}</h3>
              <p className="text-xs text-primary-400 capitalize">{user?.status}</p>
            </div>
          </div>
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-1 hover:bg-primary-800 rounded transition-colors"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        <div className="space-y-2">
          <button
            onClick={() => navigate('/chat')}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-primary-800 transition-colors text-left"
          >
            <FiMessageSquare className="w-5 h-5" />
            <span>Messages</span>
          </button>
          
          <button
            onClick={() => navigate('/chat')}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-primary-800 transition-colors text-left"
          >
            <FiUsers className="w-5 h-5" />
            <span>Groups</span>
          </button>
          
          <button
            onClick={handleProfile}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-primary-800 transition-colors text-left"
          >
            <FiUser className="w-5 h-5" />
            <span>Profile</span>
          </button>
          
          <button
            onClick={handleSettings}
            className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-primary-800 transition-colors text-left"
          >
            <FiSettings className="w-5 h-5" />
            <span>Settings</span>
          </button>
        </div>
      </nav>

      {/* Logout */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-primary-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-3 py-2 rounded-lg hover:bg-primary-800 transition-colors text-left text-error"
        >
          <FiLogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </motion.div>
  )
}

export default Sidebar
