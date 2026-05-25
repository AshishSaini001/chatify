import React, { useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getMe } from './store/slices/authSlice'
import socketService from './services/socketService'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './layouts/Layout'

// Pages
import Login from './pages/Login'
import Register from './pages/Register'
import ChatDashboard from './pages/ChatDashboard'
import Profile from './pages/Profile'
import Settings from './pages/Settings'

function App() {
  const dispatch = useDispatch()
  const { isAuthenticated, token } = useSelector(state => state.auth)
  const { theme } = useSelector(state => state.ui)

  useEffect(() => {
    // Check for existing token and try to get user info
    if (token) {
      dispatch(getMe())
        .unwrap()
        .then(() => {
          // Connect socket if user is authenticated
          socketService.connect(token)
        })
        .catch(() => {
          // Token is invalid, remove it
          localStorage.removeItem('token')
        })
    }
  }, [dispatch, token])

  useEffect(() => {
    // Apply theme to HTML element
    document.documentElement.setAttribute('data-theme', theme)
    
    // Apply system preference for auto theme
    if (theme === 'auto') {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
    }
  }, [theme])

  useEffect(() => {
    // Cleanup socket on unmount
    return () => {
      socketService.disconnect()
    }
  }, [])

  return (
    <div className="App">
      <Routes>
        {/* Public routes */}
        <Route 
          path="/login" 
          element={!isAuthenticated ? <Login /> : <Navigate to="/chat" replace />} 
        />
        <Route 
          path="/register" 
          element={!isAuthenticated ? <Register /> : <Navigate to="/chat" replace />} 
        />

        {/* Protected routes */}
        <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/chat" replace />} />
          <Route path="chat" element={<ChatDashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/chat" replace />} />
      </Routes>
    </div>
  )
}

export default App
