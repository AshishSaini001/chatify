import React from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import Header from '../components/Header'
import NotificationToast from '../components/NotificationToast'
import CreateGroupModal from '../components/CreateGroupModal'
import { useSelector } from 'react-redux'

const Layout = () => {
  const { sidebarOpen } = useSelector(state => state.ui)

  return (
    <div className="flex h-screen bg-primary-50 overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div 
        className={`flex-1 flex flex-col transition-all duration-300 ml-0 ${
          sidebarOpen ? 'md:ml-[var(--sidebar-width,250px)]' : 'md:ml-0'
        }`}
      >
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>

      {/* Notifications */}
      <NotificationToast />
      
      {/* Modals */}
      <CreateGroupModal />
    </div>
  )
}

export default Layout
