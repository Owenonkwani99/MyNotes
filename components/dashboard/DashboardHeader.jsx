import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import styles from '../../assets/styles/dashboard/dashboardheader.module.css';
import StarIcon from '@mui/icons-material/Star';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import SchoolIcon from '@mui/icons-material/School';

const DashboardHeader = ({ 
  userTier, 
  username = 'User', 
  profileImage = 'https://api.dicebear.com/7.x/avataaars/svg?seed=default&backgroundColor=b6e3f4',
  isCollapsed = false
}) => {  const getUpgradeInfo = () => {
    // Ensure we have a string, handling potential undefined values
    const tierValue = userTier || 'Free';
    
    switch (tierValue) {
      case 'Free':
        return {
          text: 'Upgrade to B',
          icon: <SchoolIcon />,
          href: '/upgrade/b-student',
          className: styles.bStudentBadge
        };
      case 'B Student':
        return {
          text: 'Upgrade to A',
          icon: <StarIcon />,
          href: '/upgrade/a-student',
          className: styles.aStudentBadge
        };
      case 'A Student':
        return null; // No upgrade option for A Student
      default:
        // Default to Free tier upgrade path if value is unexpected
        return {
          text: 'Upgrade to B',
          icon: <SchoolIcon />,
          href: '/upgrade/b-student',
          className: styles.bStudentBadge
        };
    }
  };

  const upgradeInfo = getUpgradeInfo();
  const tierBadgeClass = {
    'Free': styles.freeBadge,
    'B Student': styles.bStudentBadge,
    'A Student': styles.aStudentBadge
  }[userTier];

  return (
    <div className={styles.headerContainer}>
      <div className={styles.userInfo}>
<div className={styles.profileImage}>
  {getInitials(username)}
</div>
<div className={styles.userDetails}>
          <span className={styles.username}>{username}</span>
          <span className={`${styles.userTier} ${tierBadgeClass}`}>{userTier}</span>
        
      
      {/* {upgradeInfo && (
        <Link 
          href={upgradeInfo.href} 
          className={`${styles.upgradeBadge} ${upgradeInfo.className}`}
        >
          {upgradeInfo.icon}
          <span className={styles.upgradeText}>{upgradeInfo.text}</span>
        </Link>
      )} */}
      
      </div>
      </div>
    </div>
  );
};

DashboardHeader.propTypes = {
  userTier: PropTypes.oneOf(['Free', 'B Student', 'A Student']).isRequired,
  username: PropTypes.string,
  profileImage: PropTypes.string,
  isCollapsed: PropTypes.bool,
};

export default DashboardHeader;

// Helper to get initials from a name or email
function getInitials(name) {
  if (!name) return '';
  // If email, use first letter before @
  if (name.includes('@')) return name[0].toUpperCase();
  // If full name, use first letters of first and last
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
