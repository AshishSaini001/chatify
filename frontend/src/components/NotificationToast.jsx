import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { motion, AnimatePresence } from 'framer-motion'
import { FiX, FiInfo, FiCheck, FiAlertTriangle } from 'react-icons/fi'
import { removeNotification } from '../store/slices/uiSlice'

const NotificationToast = () => {
  const dispatch = useDispatch()
  const { notifications } = useSelector(state => state.ui)

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <FiCheck className="w-5 h-5 text-success" />
      case 'error':
        return <FiAlertTriangle className="w-5 h-5 text-error" />
      case 'warning':
        return <FiAlertTriangle className="w-5 h-5 text-warning" />
      default:
        return <FiInfo className="w-5 h-5 text-info" />
    }
  }

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.slice(0, 3).map((notification) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 100, scale: 0.8 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 100, scale: 0.8 }}
            className="bg-primary-50 border border-primary-200 rounded-lg shadow-lg p-4 min-w-[300px] max-w-md"
          >
            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0 mt-0.5">
                {getIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-primary-900">
                  {notification.title}
                </p>
                <p className="text-sm text-primary-600 mt-1">
                  {notification.message}
                </p>
              </div>
              <button
                onClick={() => dispatch(removeNotification(notification.id))}
                className="flex-shrink-0 p-1 hover:bg-primary-200 rounded transition-colors"
                aria-label="Close notification"
              >
                <FiX className="w-4 h-4 text-primary-500" />
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export default NotificationToast
