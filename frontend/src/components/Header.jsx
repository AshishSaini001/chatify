import React, { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { FiMenu, FiBell, FiSearch, FiSun, FiMoon } from 'react-icons/fi'
import { clearNotifications, removeNotification, toggleSidebar, toggleTheme } from '../store/slices/uiSlice'

const Header = () => {
  const dispatch = useDispatch()
  const { theme, notifications } = useSelector(state => state.ui)
  const { user } = useSelector(state => state.auth)
  const [showNotificationMenu, setShowNotificationMenu] = useState(false)
  const notificationMenuRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationMenuRef.current && !notificationMenuRef.current.contains(event.target)) {
        setShowNotificationMenu(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="bg-primary-50 border-b border-primary-200 px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 md:space-x-4 min-w-0 flex-1">
          <button
            onClick={() => dispatch(toggleSidebar())}
            className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
          >
            <FiMenu className="w-5 h-5 text-primary-700" />
          </button>
          
          <div className="relative hidden sm:block flex-1 max-w-md">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-500" />
            <input
              type="text"
              placeholder="Search messages..."
              className="input-primary pl-10 w-full"
            />
          </div>
        </div>

        <div className="flex items-center space-x-3 md:space-x-4 shrink-0">
          {/* Theme Toggle */}
          <button
            onClick={() => dispatch(toggleTheme())}
            className="p-2 hover:bg-primary-200 rounded-lg transition-colors"
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? (
              <FiSun className="w-5 h-5 text-primary-700" />
            ) : (
              <FiMoon className="w-5 h-5 text-primary-700" />
            )}
          </button>
          
          <div className="relative" ref={notificationMenuRef}>
            <button
              onClick={() => setShowNotificationMenu(prev => !prev)}
              className="p-2 hover:bg-primary-200 rounded-lg transition-colors relative"
              aria-label="Open notifications"
            >
              <FiBell className="w-5 h-5 text-primary-700" />
              {notifications.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-accent-50 text-white text-[10px] rounded-full flex items-center justify-center">
                  {notifications.length > 9 ? '9+' : notifications.length}
                </span>
              )}
            </button>

            {showNotificationMenu && (
              <div className="absolute right-0 mt-2 w-80 bg-primary-50 border border-primary-200 rounded-lg shadow-lg z-50">
                <div className="flex items-center justify-between px-3 py-2 border-b border-primary-200">
                  <p className="text-sm font-semibold text-primary-900">Notifications</p>
                  {notifications.length > 0 && (
                    <button
                      onClick={() => dispatch(clearNotifications())}
                      className="text-xs text-accent-100 hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="px-3 py-4 text-sm text-primary-600">No notifications</p>
                  ) : (
                    notifications.slice(0, 8).map(notification => (
                      <div key={notification.id} className="px-3 py-3 border-b border-primary-100 last:border-b-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-primary-900 truncate">{notification.title}</p>
                            <p className="text-xs text-primary-600 mt-1 line-clamp-2">{notification.message}</p>
                          </div>
                          <button
                            onClick={() => dispatch(removeNotification(notification.id))}
                            className="p-1 rounded hover:bg-primary-200"
                            aria-label="Dismiss notification"
                          >
                            <span className="text-primary-500 text-sm">x</span>
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary-300 rounded-full flex items-center justify-center">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.username}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <span className="text-primary-700 font-medium text-sm">
                  {user?.username?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-medium text-primary-900">{user?.username}</p>
              <p className="text-xs text-primary-600 capitalize">{user?.status}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
