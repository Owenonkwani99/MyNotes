import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import styles from '../../assets/styles/admin/sidebar.module.css';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Description as DescriptionIcon,
  Payment as PaymentIcon,
  Settings as SettingsIcon,
  Chat as ChatIcon,
  BarChart as BarChartIcon,
  Category as CategoryIcon,
  Logout as LogoutIcon,
  School as SchoolIcon
} from '@mui/icons-material';

import '@fontsource/poppins';

const style = {
  fontFamily: 'Poppins, sans-serif',
};

const Sidebar = ({ onLogout, isMobile, onClose }) => {
  const router = useRouter();
  // For mobile, we still need a state to track if sidebar is open
  const [mobileOpen, setMobileOpen] = useState(isMobile);

  const isActive = (path) => {
    return router.pathname === path ;
  };

  // Close mobile sidebar when route changes
  useEffect(() => {
    if (isMobile) {
      setMobileOpen(false);
      onClose && onClose();
    }
  }, [router.pathname]);
  const menuItems = [
    { path: '/admin', icon: <DashboardIcon />, label: 'Dashboard' },
    { path: '/admin/users', icon: <PeopleIcon />, label: 'Users' },
    { path: '/admin/notes', icon: <DescriptionIcon />, label: 'Notes' },
    { 
      path: '/admin/royalties',
      icon: <PaymentIcon />,
      label: 'Royalties',
      subItems: [
        { path: '/admin/royalties/periods', label: 'Periods' },
        // { path: '/admin/royalties/config', label: 'Configuration' },
        { path: '/admin/royalties/earnings', label: 'Earnings' },
      ]
    },
    { path: '/admin/payments', icon: <PaymentIcon />, label: 'Payments' },
    { path: '/admin/tiers', icon: <CategoryIcon />, label: 'Tiers' },
    { path: '/admin/analytics', icon: <BarChartIcon />, label: 'Analytics' },
    { path: '/admin/chats', icon: <ChatIcon />, label: 'Chats' },
    { path: '/admin/settings', icon: <SettingsIcon />, label: 'Settings' },
  ];
  const isActiveOrSubActive = (item) => {
    if (isActive(item.path)) return true;
    if (item.subItems) {
      return item.subItems.some(subItem => router.pathname.startsWith(subItem.path));
    }
    return false;
  };

  return (
    <>
      {isMobile && (
        <div 
          className={`${styles.overlay} ${isMobile ? styles.visible : ''}`}
          onClick={onClose}
          style={style}
        ></div>
      )}
      <aside className={`${styles.sidebar} ${isMobile ? '' : styles.hoverExpand}`}>
        <div className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <SchoolIcon className={styles.logoIcon} />
            <span className={styles.logoText}>MyNotes</span>
          </div>
        </div>
        
        <nav className={styles.sidebarNav}>
          {menuItems.map((item) => (
            <div key={item.path} className={styles.navItemContainer}>
              <Link 
                href={item.path}
                className={`${styles.navItem} ${isActiveOrSubActive(item) ? styles.active : ''}`}
              >
                <span className={styles.navIcon}>{item.icon}</span>
                <span className={styles.navLabel}>{item.label}</span>
              </Link>
              
              {item.subItems && isActiveOrSubActive(item) && (
                <div className={styles.subItems}>
                  {item.subItems.map((subItem) => (
                    <Link
                      key={subItem.path}
                      href={subItem.path}
                      className={`${styles.subItem} ${isActive(subItem.path) ? styles.active : ''}`}
                    >
                      {subItem.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        
        <div className={styles.sidebarFooter}>
          <button 
            className={styles.logoutButton}
            onClick={onLogout}
          >
            <LogoutIcon />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar; 