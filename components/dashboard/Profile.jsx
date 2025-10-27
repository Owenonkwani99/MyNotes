import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/dashboard/profile.module.css';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import { 
  Person, 
  School, 
  Edit, 
  Save, 
  Cancel, 
  History, 
  CloudDownload,
  Bookmark,
  VerifiedUser,
  CreditCard,
  AutoAwesome,
  AccountCircle,
  CalendarToday,
  AccessTime,
  PermContactCalendar,
  Warning,
  CheckCircle
} from '@mui/icons-material';
import Link from 'next/link';

const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  
  const date = new Date(dateString);
  const options = { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric'
  };
  
  return date.toLocaleDateString('en-US', options);
};

const getRelativeTime = (dateString) => {
  if (!dateString) return 'N/A';

  const now = new Date();
  const lastActive = new Date(dateString);
  const diffInSeconds = Math.floor((now - lastActive) / 1000);

  // If the time difference is negative (future date), return the formatted date
  if (diffInSeconds < 0) {
    return formatDate(dateString);
  }

  // Define time intervals in seconds
  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60
  };

  // For times less than a minute ago
  if (diffInSeconds < 60) {
    return 'Just now';
  }

  // Check each interval
  for (const [unit, seconds] of Object.entries(intervals)) {
    const interval = Math.floor(diffInSeconds / seconds);
    
    if (interval >= 1) {
      // Special case for hours - show exact time if less than 24 hours
      if (unit === 'hour' && interval < 24) {
        const minutes = Math.floor((diffInSeconds % 3600) / 60);
        return `${interval} ${interval === 1 ? 'hr' : 'hrs'}${minutes > 0 ? ` ${minutes} ${minutes === 1 ? 'm' : 'm'}` : ''} ago`;
      }
      
      return `${interval} ${interval === 1 ? unit : unit + 's'} ago`;
    }
  }

  // For anything less than an hour
  const minutes = Math.floor(diffInSeconds / 60);
  return `${minutes} ${minutes === 1 ? 'm' : 'm'} ago`;
};

const Profile = () => {
  const router = useRouter();
  const { user: authUser, loading } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saveStatus, setSaveStatus] = useState({ type: '', message: '' });
  const [profileCompletion, setProfileCompletion] = useState(0);

  // Fetch user profile data
  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        const response = await fetch('/api/user/profile', {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        });
        const data = await response.json();
        setProfileData(data);
        calculateProfileCompletion(data);
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    if (authUser) {
      fetchProfileData();
    }
  }, [authUser]);

  // Calculate profile completion percentage
  const calculateProfileCompletion = (data) => {
    const fields = [
      'firstName',
      'lastName',
      'university',
      'course',
      'yearOfStudy'
    ];
    
    const completedFields = fields.filter(field => data[field]);
    const percentage = (completedFields.length / fields.length) * 100;
    setProfileCompletion(percentage);
  };

  if (!authUser && !loading) {
    router.push('/auth/login');
    return null;
  }
  
  const userData = profileData || {
    name: 'John Doe',
    email: 'john.doe@example.com',
    username: 'johndoe123',
    university: 'University of Nairobi',
    course: 'Computer Science',
    yearOfStudy: '3rd Year',
    createdAt: 'January 2023',
    lastActive: '2 hrs ago',
    userTier: 'Free',
    // free users don't have downloads only bookmarks and limited ai chats.
    downloads: 15,
    bookmarks: 8,
    notesCreated: 12,
    chatMessages: 5,
    remainingFreeMessages: 5
  };

  const [formData, setFormData] = useState({
    firstName: userData.firstName || '',
    lastName: userData.lastName || '',
    university: userData.university || '',
    course: userData.course || '',
    yearOfStudy: userData.yearOfStudy || '1st Year'
  });

  useEffect(() => {
    if (profileData) {
      setFormData({
        firstName: profileData.firstName || '',
        lastName: profileData.lastName || '',
        university: profileData.university || '',
        course: profileData.course || '',
        yearOfStudy: profileData.yearOfStudy || '1st Year'
      });
    }
  }, [profileData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveStatus({ type: 'loading', message: 'Saving changes...' });

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) throw new Error('Failed to update profile');

      const updatedData = await response.json();
      setProfileData(updatedData);
      calculateProfileCompletion(updatedData);
      setIsEditing(false);
      setSaveStatus({ type: 'success', message: 'Profile updated successfully!' });
    } catch (error) {
      setSaveStatus({ type: 'error', message: 'Failed to update profile' });
    }
  };

  const handleCancel = () => {
    // Reset form data to original values
    setFormData({
      firstName: profileData?.firstName || '',
      lastName: profileData?.lastName || '',
      university: profileData?.university || '',
      course: profileData?.course || '',
      yearOfStudy: profileData?.yearOfStudy || '1st Year'
    });
    setIsEditing(false);
  };

  // Helper function to render tier badge
  const renderTierBadge = (tierName) => {
    switch(tierName) {
      case 'A Student':
        return <span className={styles.premiumBadge}>A Student</span>;
      case 'B Student':
        return <span className={styles.basicBadge}>B Student</span>;
      case 'Free':
      default:
        return <span className={styles.freeBadge}>Free Plan</span>;
    }
  };

  return (
    <div className={styles.profileContainer}>
      
      <div className={styles.profileHeader}>
        <h1>My Profile</h1>
        <p>View and manage your personal information</p>
      </div>

      <div className={styles.profileGrid}>
        {/* Profile Info Card */}
        <div className={styles.profileCard}>
          <div className={styles.cardHeader}>
            <h2><Person /> Personal Information</h2>
            {!isEditing ? (
              <button 
                className={styles.editButton} 
                onClick={() => setIsEditing(true)}
              >
                <Edit /> Edit
              </button>
            ) : null}
          </div>

          {!isEditing ? (
            <div className={styles.profileInfo}>
              <div className={styles.profileImageContainer}>
                <div className={styles.avatarIcon}>
                  <AccountCircle />
                </div>
                <button className={styles.changePhotoButton}>
                  <Edit fontSize="small" />
                </button>
              </div>
              
              <div className={styles.infoDetails}>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Name:</span>
                  <span className={styles.infoValue}>{userData.firstName} {userData.lastName}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Username:</span>
                  <span className={styles.infoValue}>{userData.username}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Email:</span>
                  <span className={styles.infoValue}>{userData.email}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>University:</span>
                  <span className={styles.infoValue}>{userData.university}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Course:</span>
                  <span className={styles.infoValue}>{userData.course}</span>
                </div>
                <div className={styles.infoItem}>
                  <span className={styles.infoLabel}>Year:</span>
                  <span className={styles.infoValue}>{userData.yearOfStudy}</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.editForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="firstName">
                    First Name
                  </label>
                  <input 
                    type="text" 
                    id="firstName" 
                    name="firstName"
                    value={formData.firstName}
                    placeholder="Ex. Peter"
                    onChange={handleChange} 
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="lastName">
                    Last Name
                  </label>
                  <input 
                    type="text" 
                    id="lastName" 
                    name="lastName"
                    value={formData.lastName}
                    placeholder="Ex. Parker"
                    onChange={handleChange} 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="university">
                    University
                  </label>
                  <input 
                    type="text" 
                    id="university" 
                    name="university"
                    value={formData.university}
                    placeholder="Ex. University of Nairobi"
                    onChange={handleChange} 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="course">Course</label>
                  <input 
                    type="text" 
                    id="course" 
                    name="course"
                    value={formData.course}
                    placeholder="Ex. Computer Science"
                    onChange={handleChange} 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="yearOfStudy">Year of Study</label>
                  <select 
                    id="yearOfStudy" 
                    name="yearOfStudy" 
                    value={formData.yearOfStudy}
                    onChange={handleChange}
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="5th Year">5th Year</option>
                    <option value="Postgraduate">Postgraduate</option>
                  </select>
                </div>
              </div>
              
              <div className={styles.formActions}>
                <button type="button" className={styles.cancelButton} onClick={handleCancel}>
                  <Cancel /> Cancel
                </button>
                <button type="submit" className={styles.saveButton} >
                  <Save /> Save Changes
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Account Info Card */}
        <div className={styles.accountInfoCard}>
          <div className={styles.cardHeader}>
            <h2><PermContactCalendar /> Account Information</h2>
          </div>
          
          <div className={styles.accountDetails}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Member Since:</span>
              <span className={styles.infoValue}>
                {formatDate(userData.createdAt)}
              </span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Last Active:</span>
              <span className={styles.infoValue}>
                {getRelativeTime(userData.lastLogin)}
              </span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Account Type:</span>
              <span className={styles.infoValue}>
                {renderTierBadge(userData.userTier)}
              </span>
            </div>
          </div>
          
          <div className={styles.accountActions}>
            <Link href="/dashboard/settings" className={styles.settingsButton}>
              Manage Account Settings
            </Link>
            {userData.userTier === 'Free' && (
              <Link href="/upgrade" className={styles.upgradeButton}>
                Upgrade Your Account
              </Link>
            )}
          </div>
        </div>

        {/* Subscription Card */}
        <div className={styles.subscriptionCard}>
          <div className={styles.cardHeader}>
            <h2><VerifiedUser /> Subscription</h2>
          </div>
          
          <div className={styles.planDetails}>
            <div className={styles.currentPlan}>
              <div className={styles.planBadge}>
                {renderTierBadge(userData.userTier)}
              </div>
              <p>Your current plan: <strong>{userData.userTier}</strong></p>
              
              {userData.userTier === 'Free' && (
                <div className={styles.freeUsage}>
                  <div className={styles.usageInfo}>
                    <div className={styles.usageLabel}>
                      <AutoAwesome fontSize="small" /> AI Chat Messages Remaining:
                    </div>
                    <div className={styles.usageValue}>
                      {userData.remainingFreeMessages} / 10
                    </div>
                  </div>
                  <div className={styles.usageBar}>
                    <div 
                      className={styles.usageProgress} 
                      style={{ width: `${(userData.remainingFreeMessages / 10) * 100}%` }}
                    ></div>
                  </div>
                  <p className={styles.upgradeMessage}>
                    Upgrade to get more AI chat messages and unlock premium features!
                  </p>
                </div>
              )}
            </div>
            
            <div className={styles.planActions}>
              {userData.userTier === 'Free' ? (
                <div className={styles.upgradeTiers}>
                  <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
                    Upgrade to B Student
                  </Link>
                  <Link href="/dashboard/upgrade" className={`${styles.upgradeButton} ${styles.primary}`}>
                    Upgrade to A Student
                  </Link>
                </div>
              ) : userData.userTier === 'B Student' ? (
                <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
                  Upgrade to A Student
                </Link>
              ) : (
                <Link href="/billing" className={styles.manageButton}>
                  Manage Subscription
                </Link>
              )}
            </div>
          </div>
          
          {userData.userTier !== 'Free' && (
            <div className={styles.billingInfo}>
              <h3><CreditCard /> Payment Information</h3>
              <p>Manage your payment methods and billing history</p>
              <Link href="/billing" className={styles.billingButton}>
                View Billing Details
              </Link>
            </div>
          )}
        </div>

        {/* Activity Summary Card */}
        {/* <div className={styles.statsCard}>
          <div className={styles.cardHeader}>
            <h2><History /> Activity Summary</h2>
          </div>
          
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <div className={styles.statValueRow}>
                <CloudDownload className={styles.statIcon} />
                <span className={styles.statValue}>{userData.downloads}</span>
              </div>
              <span className={styles.statLabel}>Downloads</span>
            </div>
            
            <div className={styles.statItem}>
              <div className={styles.statValueRow}>
                <Bookmark className={styles.statIcon} />
                <span className={styles.statValue}>{userData.bookmarks}</span>
              </div>
              <span className={styles.statLabel}>Bookmarks</span>
            </div>
            
            <div className={styles.statItem}>
              <div className={styles.statValueRow}>
                <School className={styles.statIcon} />
                <span className={styles.statValue}>{userData.notesCreated}</span>
              </div>
              <span className={styles.statLabel}>Notes Created</span>
            </div>
            
            <div className={styles.statItem}>
              <div className={styles.statValueRow}>
                <AccessTime className={styles.statIcon} />
                <span className={styles.statValue}>{userData.chatMessages}</span>
              </div>
              <span className={styles.statLabel}>AI Chat Messages</span>
            </div>
          </div>
          
          {userData.userTier === 'Free' && (
            <div className={styles.upgradeStats}>
              <p>Upgrade to get more downloads and unlimited AI chat messages!</p>
              <Link href="/dashboard/upgrade" className={styles.viewPlansButton}>
                View Plans
              </Link>
            </div>
          )}
        </div> */}
      </div>
    </div>
  );
};

export default Profile; 