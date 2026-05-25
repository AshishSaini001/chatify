import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion } from 'framer-motion'
import { FiBell, FiLock, FiMoon, FiSun, FiVolume2, FiGlobe, FiUser, FiType, FiMonitor } from 'react-icons/fi'
import { toggleTheme, setTheme } from '../store/slices/uiSlice'
import { updateStatus } from '../store/slices/userSlice'
import toast from 'react-hot-toast'

const Settings = () => {
  const dispatch = useDispatch()
  const { theme } = useSelector(state => state.ui)
  const { user } = useSelector(state => state.auth)
  
  // Local state for appearance settings
  const [fontSize, setFontSize] = useState('medium')
  const [sidebarWidth, setSidebarWidth] = useState('medium')
  const [messageStyle, setMessageStyle] = useState('bubbles')

  const handleThemeToggle = () => {
    dispatch(toggleTheme())
    toast.success(`Theme changed to ${theme === 'dark' ? 'light' : 'dark'} mode`)
  }

  const handleThemeSelect = (newTheme) => {
    dispatch(setTheme(newTheme))
    toast.success(`Theme changed to ${newTheme} mode`)
  }

  const handleFontSizeChange = (size) => {
    setFontSize(size)
    const root = document.documentElement
    const fontSizePx = size === 'small' ? '14px' : size === 'large' ? '18px' : '16px'
    root.style.setProperty('font-size', fontSizePx)
    root.style.fontSize = fontSizePx
    // Also apply to body for immediate effect
    document.body.style.fontSize = fontSizePx
    toast.success(`Font size changed to ${size}`)
  }

  const handleSidebarWidthChange = (width) => {
    setSidebarWidth(width)
    const sidebarWidthPx = width === 'small' ? '200px' : width === 'large' ? '300px' : '250px'
    document.documentElement.style.setProperty('--sidebar-width', sidebarWidthPx)
    // Also update inline styles for immediate effect
    const sidebar = document.querySelector('.fixed.left-0')
    if (sidebar) {
      sidebar.style.width = sidebarWidthPx
    }
    const mainContent = document.querySelector('.flex-1.flex.flex-col')
    if (mainContent) {
      mainContent.style.marginLeft = sidebarWidthPx
    }
    toast.success(`Sidebar width changed to ${width}`)
  }

  const handleMessageStyleChange = (style) => {
    setMessageStyle(style)
    document.documentElement.setAttribute('data-message-style', style)
    // Force re-render of message bubbles
    const messageBubbles = document.querySelectorAll('.message-bubble')
    messageBubbles.forEach(bubble => {
      // Remove existing style classes
      bubble.classList.remove('style-bubbles', 'style-minimal', 'style-compact')
      // Add new style class
      bubble.classList.add(`style-${style}`)
      // Force reflow
      bubble.style.display = 'none'
      bubble.offsetHeight // Trigger reflow
      bubble.style.display = ''
    })
    toast.success(`Message style changed to ${style}`)
  }

  const handleStatusUpdate = async (status) => {
    try {
      await dispatch(updateStatus(status)).unwrap()
      toast.success(`Status updated to ${status}`)
    } catch (error) {
      toast.error('Failed to update status')
    }
  }

  const settingsSections = [
    {
      title: 'Status',
      icon: FiUser,
      items: [
        {
          label: 'Online Status',
          description: 'Set your current availability status',
          type: 'select',
          value: user?.status || 'offline',
          onChange: handleStatusUpdate,
          options: [
            { value: 'online', label: '🟢 Online' },
            { value: 'away', label: '🟡 Away' },
            { value: 'offline', label: '⚫ Offline' }
          ]
        }
      ]
    },
    {
      title: 'Appearance',
      icon: theme === 'dark' ? FiMoon : FiSun,
      items: [
        {
          label: 'Theme Mode',
          description: 'Choose your preferred theme',
          type: 'select',
          value: theme,
          onChange: handleThemeSelect,
          options: [
            { value: 'light', label: '☀️ Light' },
            { value: 'dark', label: '🌙 Dark' },
            { value: 'auto', label: '🔄 Auto (System)' }
          ]
        },
        {
          label: 'Font Size',
          description: 'Adjust the text size throughout the app',
          type: 'select',
          value: fontSize,
          onChange: handleFontSizeChange,
          options: [
            { value: 'small', label: '📝 Small' },
            { value: 'medium', label: '📄 Medium' },
            { value: 'large', label: '📃 Large' }
          ]
        },
        {
          label: 'Sidebar Width',
          description: 'Adjust the sidebar width',
          type: 'select',
          value: sidebarWidth,
          onChange: handleSidebarWidthChange,
          options: [
            { value: 'small', label: '📏 Small' },
            { value: 'medium', label: '📐 Medium' },
            { value: 'large', label: '📏 Large' }
          ]
        },
        {
          label: 'Message Style',
          description: 'Choose how messages are displayed',
          type: 'select',
          value: messageStyle,
          onChange: handleMessageStyleChange,
          options: [
            { value: 'bubbles', label: '💬 Bubbles' },
            { value: 'minimal', label: '📝 Minimal' },
            { value: 'compact', label: '📋 Compact' }
          ]
        }
      ]
    },
    {
      title: 'Notifications',
      icon: FiBell,
      items: [
        {
          label: 'Message Notifications',
          description: 'Receive notifications for new messages',
          type: 'toggle',
          value: true,
          onChange: () => toast.success('Notification settings updated')
        },
        {
          label: 'Sound Effects',
          description: 'Play sounds for messages and notifications',
          type: 'toggle',
          value: true,
          onChange: () => toast.success('Sound settings updated')
        }
      ]
    },
    {
      title: 'Privacy & Security',
      icon: FiLock,
      items: [
        {
          label: 'Online Status',
          description: 'Show when you are active',
          type: 'toggle',
          value: true,
          onChange: () => toast.success('Privacy settings updated')
        },
        {
          label: 'Read Receipts',
          description: 'Let others know when you have read their messages',
          type: 'toggle',
          value: true,
          onChange: () => toast.success('Read receipts updated')
        }
      ]
    },
    {
      title: 'Language & Region',
      icon: FiGlobe,
      items: [
        {
          label: 'Language',
          description: 'Choose your preferred language',
          type: 'select',
          value: 'English',
          options: ['English', 'Spanish', 'French', 'German', 'Chinese'],
          onChange: () => toast.success('Language updated')
        },
        {
          label: 'Time Zone',
          description: 'Set your time zone',
          type: 'select',
          value: 'UTC+00:00',
          options: ['UTC+00:00', 'UTC+05:30', 'UTC-08:00', 'UTC+01:00'],
          onChange: () => toast.success('Time zone updated')
        }
      ]
    }
  ]

  return (
    <div className="flex-1 overflow-y-auto p-6 custom-scrollbar" style={{ height: 'calc(100vh - 4rem)' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-4xl mx-auto pb-8"
      >
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-primary-900 mb-2">Settings</h1>
          <p className="text-primary-600">
            Manage your account settings and preferences
          </p>
        </div>

        <div className="space-y-6">
          {settingsSections.map((section, index) => (
            <motion.div
              key={section.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="card p-6"
            >
              <div className="flex items-center mb-4">
                <section.icon className="w-5 h-5 text-primary-600 mr-3" />
                <h2 className="text-lg font-semibold text-primary-900">
                  {section.title}
                </h2>
              </div>

              <div className="space-y-4">
                {section.items.map((item, itemIndex) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between py-3 border-b border-primary-100 last:border-0"
                  >
                    <div className="flex-1">
                      <h3 className="text-sm font-medium text-primary-900">
                        {item.label}
                      </h3>
                      <p className="text-sm text-primary-600">
                        {item.description}
                      </p>
                    </div>

                    <div className="ml-4">
                      {item.type === 'toggle' && (
                        <button
                          onClick={item.onChange}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            item.value ? 'bg-accent-50' : 'bg-primary-300'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              item.value ? 'translate-x-6' : 'translate-x-1'
                            }`}
                          />
                        </button>
                      )}

                      {item.type === 'select' && (
                        <select
                          value={item.value}
                          onChange={(e) => item.onChange(e.target.value)}
                          className="input-primary text-sm py-1 px-2"
                        >
                          {item.options.map((option) => (
                            <option 
                              key={typeof option === 'string' ? option : option.value} 
                              value={typeof option === 'string' ? option : option.value}
                            >
                              {typeof option === 'string' ? option : option.label}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Account Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="card p-6 mt-6"
        >
          <h2 className="text-lg font-semibold text-primary-900 mb-4">
            Account Information
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-primary-600">User ID:</span>
              <span className="text-primary-900 font-mono">{user?.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-primary-600">Email:</span>
              <span className="text-primary-900">{user?.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-primary-600">Account Type:</span>
              <span className="text-primary-900">Standard</span>
            </div>
            <div className="flex justify-between">
              <span className="text-primary-600">Member Since:</span>
              <span className="text-primary-900">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
              </span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  )
}

export default Settings
