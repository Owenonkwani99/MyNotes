"use client";

import React, { useEffect } from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styles from '../../assets/styles/dashboard/dashboardsidebar.module.css';
import { useRouter, usePathname } from 'next/navigation';
import DashboardHeader from './DashboardHeader';
import { createClient } from '../../utils/supabase/client';

// Import MUI Icons
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import BookmarksOutlinedIcon from '@mui/icons-material/BookmarksOutlined';
import SchoolIcon from '@mui/icons-material/School';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import SettingsIcon from '@mui/icons-material/Settings';
import LogoutIcon from '@mui/icons-material/Logout';
import ChatIcon from '@mui/icons-material/Chat';
import LockIcon from '@mui/icons-material/Lock';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';


const DashboardSidebar = ({ user, userTier, username, onCollapse }) => {
  const router = useRouter();
  const currentPath = usePathname();
  const effectiveTier = userTier || user?.userTier;

  // Inform parent about the current hover state (simulating collapsed for styling)
  useEffect(() => {
    // Initially set as "collapsed" since sidebar starts in narrow state
    onCollapse?.(true);
  }, []);
  const isActive = (path) => currentPath === path;

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.push('/auth/login');
    } catch {
      console.error('Logout error:');
    }
  };

  // Use our effective tier for permission checks
  const canAccessChat = ['B Student', 'A Student'].includes(effectiveTier) || 
                       ['ADMIN', 'SUPER_ADMIN'].includes(user?.role);
  const canAccessScholar = ['B Student', 'A Student'].includes(effectiveTier) || 
                          ['ADMIN', 'SUPER_ADMIN'].includes(user?.role);

  const isAdmin = ['ADMIN', 'SUPER_ADMIN'].includes(user?.role);
  
  const handleSidebarHover = (isHovering) => {
    onCollapse?.(!isHovering);
  };

  return (
    <aside 
      className={`${styles.sidebar} sidebar`}
      onMouseEnter={() => handleSidebarHover(true)}
      onMouseLeave={() => handleSidebarHover(false)}
    >
      <nav className={styles.navigation}>
        <Link href="/dashboard" className={`${styles.navItem} ${isActive('/dashboard') ? styles.active : ''}`}>
          <SpaceDashboardIcon />
          <span className={styles.navText}>Dashboard</span>
        </Link>

        <Link href="/dashboard/notes" className={`${styles.navItem} ${isActive('/dashboard/notes') ? styles.active : ''}`}>
          <MenuBookIcon />
          <span className={styles.navText}>My Notes</span>
        </Link>

        <Link href="/dashboard/bookmarks" className={`${styles.navItem} ${isActive('/dashboard/bookmarks') ? styles.active : ''}`}>
          <BookmarksOutlinedIcon />
          <span className={styles.navText}>Bookmarks</span>
        </Link>

        <Link 
          href={canAccessScholar ? '/dashboard/scholar' : '/dashboard/scholar-program'} 
          className={`${styles.navItem} ${isActive('/dashboard/scholar') || isActive('/dashboard/scholar-program') ? styles.active : ''}`}
        >
          <SchoolIcon />
          <span className={styles.navText}>Scholar Program</span>
          {!canAccessScholar && (
            <span className={styles.lockBadge}>
              <LockIcon fontSize="small" />
            </span>
          )}
        </Link>

        <Link 
          href={canAccessChat ? '/dashboard/chat' : '/dashboard/chat-upgrade'} 
          className={`${styles.navItem} ${isActive('/dashboard/chat') || isActive('/dashboard/chat-upgrade') ? styles.active : ''}`}
        >
          <ChatIcon />
          <span className={styles.navText}>Chat</span>
          {!canAccessChat && (
            <span className={styles.lockBadge}>
              <LockIcon fontSize="small" />
            </span>
          )}
        </Link>

        <div className={styles.separator} />

        <Link href="/dashboard/profile" className={`${styles.navItem} ${isActive('/dashboard/profile') ? styles.active : ''}`}>
          <AccountCircleIcon />
          <span className={styles.navText}>Profile</span>
        </Link>

        <Link href="/dashboard/settings" className={`${styles.navItem} ${isActive('/dashboard/settings') ? styles.active : ''}`}>
          <SettingsIcon />
          <span className={styles.navText}>Settings</span>
        </Link>

        <div className={styles.separator} />

        <button 
          onClick={handleLogout} 
          className={styles.navItem}
        >
          <LogoutIcon />
          <span className={styles.navText}>Logout</span>
        </button>
        
      </nav>      
      <div className={styles.headerBottom}>
        <DashboardHeader 
          userTier={effectiveTier} 
          username={username}
          isCollapsed={true} // Always pass true initially, will update on hover
        />
      </div>
    </aside>
  );
};

DashboardSidebar.propTypes = {
  user: PropTypes.object,
  userTier: PropTypes.string,
  username: PropTypes.string,
  onCollapse: PropTypes.func,
};

export default DashboardSidebar;