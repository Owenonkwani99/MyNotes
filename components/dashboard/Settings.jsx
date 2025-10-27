import React, { useState } from 'react';
import styles from '../../assets/styles/dashboard/settings.module.css';
import { useRouter } from 'next/navigation';
import { useAuth } from '../../context/AuthContext';
import {
  Notifications,
  Visibility,
  VisibilityOff,
  ColorLens,
  Language,
  DataUsage,
  Security,
  Devices,
  Delete,
  Save,
  ArrowForward,
  Check,
  Close,
  Email,
  Lock,
  CreditCard,
  FormatSize,
  Description,
  HelpOutline,
  Gavel,
  ContactSupport,
  Upgrade,
  AddCard,
  Receipt,
  Person2Rounded,
  ExitToApp
} from '@mui/icons-material';
import Link from 'next/link';

const Settings = ({ userTier }) => {
  const router = useRouter();
  const { user: authUser, loading } = useAuth();
  
  // Use authenticated user or fallback to provided user or default values
  const userData = authUser || userTier || {
    email: 'john.doe@example.com',
    userTier: 'Free' // Changed from 'plan' to 'userTier' to match schema
  };

  const [settings, setSettings] = useState({
    theme: 'dark',
    language: 'english',
    fontSize: 'medium',
    defaultNoteFormat: 'markdown',
    emailNotifications: true,
    studyReminders: true,
    marketingEmails: false,
    dataUsage: 'balanced',
    autoplay: false,
    twoFactorAuth: false
  });

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  
  const [emailForm, setEmailForm] = useState({
    currentEmail: userData.email,
    newEmail: '',
    password: ''
  });
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [updateSuccess, setUpdateSuccess] = useState({ email: false, password: false });

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleEmailFormChange = (e) => {
    const { name, value } = e.target;
    setEmailForm(prev => ({
      ...prev,
      [name]: value
    }));
  };
  
  const handlePasswordFormChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    // Here you would typically send the updated settings to your backend
    console.log('Saving settings:', settings);
    
    // Show success message
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };
  
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setEmailError('');
    setUpdateSuccess(prev => ({ ...prev, email: false }));

    try {
      const response = await fetch('/api/user/update-email', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(emailForm)
      });

      const data = await response.json();

      if (!response.ok) {
        setEmailError(data.message);
        return;
      }

      setUpdateSuccess(prev => ({ ...prev, email: true }));
      setShowChangeEmail(false);
      // Reset form
      setEmailForm({
        currentEmail: emailForm.newEmail,
        newEmail: '',
        password: ''
      });

      // Show success message
      setTimeout(() => {
        setUpdateSuccess(prev => ({ ...prev, email: false }));
      }, 3000);
    } catch (error) {
      setEmailError('Failed to update email. Please try again.');
    }
  };
  
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError('');
    setUpdateSuccess(prev => ({ ...prev, password: false }));

    // Validate password match
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    try {
      const response = await fetch('/api/user/update-password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(passwordForm)
      });

      const data = await response.json();

      if (!response.ok) {
        setPasswordError(data.message);
        return;
      }

      setUpdateSuccess(prev => ({ ...prev, password: true }));
      setShowChangePassword(false);
      // Reset form
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });

      // Show success message
      setTimeout(() => {
        setUpdateSuccess(prev => ({ ...prev, password: false }));
      }, 3000);
    } catch (error) {
      setPasswordError('Failed to update password. Please try again.');
    }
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
    <div className={styles.settingsContainer}>
      <div className={styles.settingsHeader}>
        <h1>Settings</h1>
        <p>Customize your experience</p>
      </div>

      {saveSuccess && (
        <div className={styles.saveSuccess}>
          <Check /> Settings saved successfully!
        </div>
      )}

      <div className={styles.settingsGrid}>
        {/* Account Management */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <Person2Rounded />
            <h2>Account Management</h2>
          </div>
          <div className={styles.settingsSection}>
            {!showChangeEmail ? (
              <button 
                className={styles.accountButton}
                onClick={() => setShowChangeEmail(true)}
              >
                <Email /> Change Email
              </button>
            ) : (
              <form onSubmit={handleEmailSubmit} className={styles.changeForm}>
                <h3>Change Email Address</h3>
                {emailError && <div className={styles.errorMessage}>{emailError}</div>}
                {updateSuccess.email && (
                  <div className={styles.successMessage}>Email updated successfully!</div>
                )}
                <div className={styles.formGroup}>
                  <label htmlFor="currentEmail">Current Email</label>
                  <input 
                    type="email" 
                    id="currentEmail" 
                    name="currentEmail" 
                    value={emailForm.currentEmail} 
                    disabled
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="newEmail">New Email</label>
                  <input 
                    type="email" 
                    id="newEmail" 
                    name="newEmail" 
                    value={emailForm.newEmail} 
                    onChange={handleEmailFormChange} 
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="password">Confirm with Password</label>
                  <input 
                    type="password" 
                    id="password" 
                    name="password" 
                    value={emailForm.password} 
                    onChange={handleEmailFormChange} 
                    required 
                  />
                </div>
                <div className={styles.formActions}>
                  <button 
                    type="button" 
                    className={styles.cancelButton}
                    onClick={() => setShowChangeEmail(false)}
                  >
                    <Close /> Cancel
                  </button>
                  <button type="submit" className={styles.saveButton}>
                    <Save /> Save Changes
                  </button>
                </div>
              </form>
            )}
            
            {!showChangePassword ? (
              <button 
                className={styles.accountButton}
                onClick={() => setShowChangePassword(true)}
              >
                <Lock /> Change Password
              </button>
            ) : (
              <form onSubmit={handlePasswordSubmit} className={styles.changeForm}>
                <h3>Change Password</h3>
                {passwordError && <div className={styles.errorMessage}>{passwordError}</div>}
                {updateSuccess.password && (
                  <div className={styles.successMessage}>Password updated successfully!</div>
                )}
                <div className={styles.formGroup}>
                  <label htmlFor="currentPassword">Current Password</label>
                  <input 
                    type="password" 
                    id="currentPassword" 
                    name="currentPassword" 
                    value={passwordForm.currentPassword} 
                    onChange={handlePasswordFormChange} 
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="newPassword">New Password</label>
                  <input 
                    type="password" 
                    id="newPassword" 
                    name="newPassword" 
                    value={passwordForm.newPassword} 
                    onChange={handlePasswordFormChange} 
                    required 
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input 
                    type="password" 
                    id="confirmPassword" 
                    name="confirmPassword" 
                    value={passwordForm.confirmPassword} 
                    onChange={handlePasswordFormChange} 
                    required 
                  />
                </div>
                <div className={styles.formActions}>
                  <button 
                    type="button" 
                    className={styles.cancelButton}
                    onClick={() => setShowChangePassword(false)}
                  >
                    <Close /> Cancel
                  </button>
                  <button type="submit" className={styles.saveButton}>
                    <Save /> Save Changes
                  </button>
                </div>
              </form>
            )}
            
            {!showDeleteConfirm ? (
              <button 
                className={styles.deleteAccountButton}
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Delete /> Delete Account
              </button>
            ) : (
              <div className={styles.deleteConfirm}>
                <p>Are you sure you want to delete your account? This action cannot be undone.</p>
                <div className={styles.deleteActions}>
                  <button 
                    className={styles.cancelDeleteButton}
                    onClick={() => setShowDeleteConfirm(false)}
                  >
                    <Close /> Cancel
                  </button>
                  <button className={styles.confirmDeleteButton}>
                    <Delete /> Confirm Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Subscription & Billing */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <h2><CreditCard /> Subscription & Billing</h2>
          </div>
          <div className={styles.settingsSection}>
            <div className={styles.currentPlanInfo}>
              <h3>Current Plan</h3>
              <div className={styles.planBadge}>
                {renderTierBadge(userData.userTier)}
              </div>
            </div>
            
            <div className={styles.billingActions}>
              <Link href="/upgrade" className={styles.billingButton}>
                <Upgrade /> Upgrade/Downgrade Plan
              </Link>
              {userData.userTier !== 'Free' && (
                <>
                  <Link href="/billing/payment-methods" className={styles.billingButton}>
                    <AddCard /> Manage Payment Methods
                  </Link>
                  <Link href="/billing/history" className={styles.billingButton}>
                    <Receipt /> View Billing History
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Appearance Settings */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <h2><ColorLens /> Appearance</h2>
          </div>
          <div className={styles.settingsSection}>
            <div className={styles.settingItem}>
              <label htmlFor="theme">Theme</label>
              <div className={styles.themeSelector}>
                <div 
                  className={`${styles.themeOption} ${settings.theme === 'dark' ? styles.selected : ''}`}
                  onClick={() => setSettings(prev => ({ ...prev, theme: 'dark' }))}
                >
                  <div className={styles.themeSwatch} style={{ background: '#121212' }}></div>
                  <span>Dark</span>
                  {settings.theme === 'dark' && <Check className={styles.selectedIcon} />}
                </div>
                {/* Other theme options commented out in original code */}
              </div>
            </div>
            
            <div className={styles.settingItem}>
              <label htmlFor="fontSize">Font Size</label>
              <select 
                id="fontSize" 
                name="fontSize" 
                value={settings.fontSize} 
                onChange={handleChange}
                className={styles.selectInput}
              >
                <option value="small">Small</option>
                <option value="medium">Medium</option>
                <option value="large">Large</option>
              </select>
            </div>
            
            <div className={styles.settingItem}>
              <label htmlFor="defaultNoteFormat">Default Note Format</label>
              <select 
                id="defaultNoteFormat" 
                name="defaultNoteFormat" 
                value={settings.defaultNoteFormat} 
                onChange={handleChange}
                className={styles.selectInput}
              >
                <option value="markdown">Markdown</option>
                <option value="richtext">Rich Text</option>
                <option value="plaintext">Plain Text</option>
              </select>
            </div>
          </div>
        </div>

        {/* Language Settings */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <h2><Language /> Language</h2>
          </div>
          <div className={styles.settingsSection}>
            <div className={styles.settingItem}>
              <label htmlFor="language">Preferred Language</label>
              <select 
                id="language" 
                name="language" 
                value={settings.language} 
                onChange={handleChange}
                className={styles.selectInput}
              >
                <option value="english">English</option>
                <option value="swahili">Swahili</option>
                <option value="french">French</option>
                <option value="spanish">Spanish</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <h2><Notifications /> Notifications</h2>
          </div>
          <div className={styles.settingsSection}>
            <div className={styles.settingItem}>
              <div className={styles.settingToggle}>
                <label htmlFor="emailNotifications">Email Notifications</label>
                <div className={styles.toggleSwitch}>
                  <input 
                    type="checkbox" 
                    id="emailNotifications" 
                    name="emailNotifications" 
                    checked={settings.emailNotifications} 
                    onChange={handleChange} 
                  />
                  <span className={styles.toggleSlider}></span>
                </div>
              </div>
              <p className={styles.settingDescription}>Receive important updates about your account and new features</p>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingToggle}>
                <label htmlFor="studyReminders">Study Reminders</label>
                <div className={styles.toggleSwitch}>
                  <input 
                    type="checkbox" 
                    id="studyReminders" 
                    name="studyReminders" 
                    checked={settings.studyReminders} 
                    onChange={handleChange} 
                  />
                  <span className={styles.toggleSlider}></span>
                </div>
              </div>
              <p className={styles.settingDescription}>Get reminders to continue your learning journey</p>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingToggle}>
                <label htmlFor="marketingEmails">Marketing Emails</label>
                <div className={styles.toggleSwitch}>
                  <input 
                    type="checkbox" 
                    id="marketingEmails" 
                    name="marketingEmails" 
                    checked={settings.marketingEmails} 
                    onChange={handleChange} 
                  />
                  <span className={styles.toggleSlider}></span>
                </div>
              </div>
              <p className={styles.settingDescription}>Receive special offers and promotions</p>
            </div>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <h2><Security /> Privacy & Security</h2>
          </div>
          <div className={styles.settingsSection}>
            <div className={styles.settingItem}>
              <div className={styles.settingToggle}>
                <label htmlFor="twoFactorAuth">Two-Factor Authentication</label>
                <div className={styles.toggleSwitch}>
                  <input 
                    type="checkbox" 
                    id="twoFactorAuth" 
                    name="twoFactorAuth" 
                    checked={settings.twoFactorAuth} 
                    onChange={handleChange} 
                  />
                  <span className={styles.toggleSlider}></span>
                </div>
              </div>
              <p className={styles.settingDescription}>Add an extra layer of security to your account</p>
            </div>

            <div className={styles.securityActions}>
              <button className={styles.securityButton}>
                <Devices /> Manage Active Sessions
              </button>
              <button className={styles.securityButton}>
                <ExitToApp /> Log Out From All Devices
              </button>
            </div>
          </div>
        </div>

        {/* Data & Privacy Settings */}
        <div className={styles.settingsCard}>
          <div className={styles.cardHeader}>
            <h2><DataUsage /> Data & Privacy</h2>
          </div>
          <div className={styles.settingsSection}>
            <div className={styles.settingItem}>
              <label htmlFor="dataUsage">Data Usage</label>
              <select 
                id="dataUsage" 
                name="dataUsage" 
                value={settings.dataUsage} 
                onChange={handleChange}
                className={styles.selectInput}
              >
                <option value="low">Low (Save Data)</option>
                <option value="balanced">Balanced</option>
                <option value="high">High Quality</option>
              </select>
              <p className={styles.settingDescription}>Control how much data the app uses</p>
            </div>

            <div className={styles.settingItem}>
              <div className={styles.settingToggle}>
                <label htmlFor="autoplay">Autoplay Media</label>
                <div className={styles.toggleSwitch}>
                  <input 
                    type="checkbox" 
                    id="autoplay" 
                    name="autoplay" 
                    checked={settings.autoplay} 
                    onChange={handleChange} 
                  />
                  <span className={styles.toggleSlider}></span>
                </div>
              </div>
              <p className={styles.settingDescription}>Automatically play videos and audio</p>
            </div>

            <div className={styles.privacyLinks}>
              <Link href="/privacy-policy" className={styles.privacyLink}>
                Privacy Policy <ArrowForward fontSize="small" />
              </Link>
              <Link href="/terms-of-service" className={styles.privacyLink}>
                Terms of Service <ArrowForward fontSize="small" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.saveButtonContainer}>
        <button className={styles.saveButton} onClick={handleSave}>
          <Save /> Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings; 