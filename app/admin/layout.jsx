"use client";
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from '@/assets/styles/layouts/adminlayout.module.css';
import Sidebar from '@/components/admin/Sidebar';
import { Menu as MenuIcon, Person as PersonIcon } from '@mui/icons-material';
import LoadingFullScreen from '@/components/ui/LoadingFullScreen';

import '@fontsource/poppins';

const style = {
  fontFamily: 'Poppins, sans-serif',
};

export default function AdminLayout({ children, user }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();

  // Only render if user is valid admin
  if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return <LoadingFullScreen message="Redirecting to admin login..." />;
  }

  const handleLogout = () => {
    logout();
  };

  return (
    <div className={styles.adminContainer} style={style}>
      {/* Desktop Sidebar */}
      <div className={styles.desktopSidebar}>
        <Sidebar onLogout={handleLogout} />
      </div>
      
      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className={styles.mobileSidebar}>
          <Sidebar 
            onLogout={handleLogout} 
            isMobile={true}
            onClose={() => setSidebarOpen(false)}
          />
        </div>
      )}
      
      {/* Main Content */}
      <div className={styles.mainContent}>
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <button 
              className={styles.menuButton}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            >
              <MenuIcon />
            </button>
            
            <div className={styles.headerTitle}>
              <h1>
                {router.pathname === '/admin' && 'Dashboard'}
                {router.pathname === '/admin/user' && 'User Management'}
                {router.pathname === '/admin/notes' && 'Notes Management'}
                {router.pathname === '/admin/royalties' && 'Royalty Management'}
                {router.pathname === '/admin/royalties/periods' && 'Royalty Periods'}
                {router.pathname === '/admin/royalties/periods/create' && 'Create Royalty Period'}
                {router.pathname === '/admin/royalties/config' && 'Royalty Configuration'}
                {router.pathname === '/admin/royalties/calculate' && 'Calculate Royalty Period'}
                {router.pathname === '/admin/royalties/earnings' && 'Royalty Earnings'}
                {router.pathname === '/admin/royalties/earnings/periods' && 'Royalty Earnings by Period'}
                {router.pathname === '/admin/payments' && 'Payments'}
                {router.pathname === '/admin/tiers' && 'Tier Management'}
                {router.pathname === '/admin/analytics' && 'Analytics'}
                {router.pathname === '/admin/chats' && 'Chat Management'}
                {router.pathname === '/admin/settings' && 'Settings'}
              </h1>
            </div>
          </div>
          
          <div className={styles.headerProfile}>
            <div className={styles.profileInfo}>
              <div className={styles.profileAvatar}>
                <PersonIcon />
              </div>
              <div className={styles.profileDetails}>
                <span className={styles.profileName}>{user?.firstName || user?.username || user?.email}</span>
                <span className={styles.roleBadge}>{user?.role}</span>
              </div>
            </div>
          </div>
        </header>
        
        <main className={styles.content}>
          {children}
        </main>

        <footer className={styles.footer}>
          <p>&copy; {new Date().getFullYear()} MyNotes | Admin Portal</p>
        </footer>
      </div>
    </div>
  );
};