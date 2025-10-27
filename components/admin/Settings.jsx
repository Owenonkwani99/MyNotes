import React, { useState } from 'react';
import styles from '../../assets/styles/admin/settings.module.css';
import { Save, Refresh, Lock, Notifications, Storage, Language, Palette } from '@mui/icons-material';

const Settings = () => {
  const [generalSettings, setGeneralSettings] = useState({
    siteName: 'Scholar Program',
    siteDescription: 'A platform for students to access educational resources and AI assistance',
    contactEmail: 'support@scholarprogram.com',
    maxUploadSize: 10,
    defaultLanguage: 'en',
    timezone: 'UTC'
  });
  
  const [chatSettings, setChatSettings] = useState({
    freeTierLimit: 5,
    bStudentLimit: 50,
    aStudentLimit: 100,
    aiModel: 'gpt-3.5-turbo',
    maxTokens: 2000,
    temperature: 0.7
  });
  
  const [paymentSettings, setPaymentSettings] = useState({
    currency: 'KES',
    bStudentPrice: 500,
    aStudentPrice: 1000,
    mpesaEnabled: true,
    mpesaBusinessShortCode: '123456',
    mpesaCallbackUrl: 'https://scholarprogram.com/api/mpesa/callback'
  });
  
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    paymentNotifications: true,
    newUserNotifications: true,
    noteSubmissionNotifications: true
  });
  
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);
  
  const handleGeneralChange = (e) => {
    const { name, value } = e.target;
    setGeneralSettings({
      ...generalSettings,
      [name]: value
    });
  };
  
  const handleChatChange = (e) => {
    const { name, value } = e.target;
    setChatSettings({
      ...chatSettings,
      [name]: name === 'temperature' ? parseFloat(value) : parseInt(value, 10)
    });
  };
  
  const handlePaymentChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPaymentSettings({
      ...paymentSettings,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleNotificationChange = (e) => {
    const { name, checked } = e.target;
    setNotificationSettings({
      ...notificationSettings,
      [name]: checked
    });
  };
  
  const handleSave = () => {
    setIsSaving(true);
    
    // Simulate API call to save settings
    setTimeout(() => {
      setIsSaving(false);
      setSaveMessage({
        type: 'success',
        text: 'Settings saved successfully!'
      });
      
      // Clear message after 3 seconds
      setTimeout(() => {
        setSaveMessage(null);
      }, 3000);
    }, 1000);
  };
  
  return (
    <div className={styles.settingsContainer}>
      <div className={styles.sectionTitle}>
        <h2>System Settings</h2>
      </div>
      
      <div className={styles.settingsTabs}>
        <button 
          className={`${styles.tabButton} ${activeTab === 'general' ? styles.active : ''}`}
          onClick={() => setActiveTab('general')}
        >
          <Palette /> General
        </button>
        <button 
          className={`${styles.tabButton} ${activeTab === 'chat' ? styles.active : ''}`}
          onClick={() => setActiveTab('chat')}
        >
          <Language /> Chat
        </button>
        <button 
          className={`${styles.tabButton} ${activeTab === 'payment' ? styles.active : ''}`}
          onClick={() => setActiveTab('payment')}
        >
          <Storage /> Payment
        </button>
        <button 
          className={`${styles.tabButton} ${activeTab === 'notifications' ? styles.active : ''}`}
          onClick={() => setActiveTab('notifications')}
        >
          <Notifications /> Notifications
        </button>
        <button 
          className={`${styles.tabButton} ${activeTab === 'security' ? styles.active : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <Lock /> Security
        </button>
      </div>
      
      <div className={styles.contentCard}>
        <div className={styles.settingsContent}>
          {activeTab === 'general' && (
            <div className={styles.settingsSection}>
              <h3>General Settings</h3>
              <p className={styles.sectionDescription}>
                Configure basic settings for your platform.
              </p>
              
              <div className={styles.formGroup}>
                <label>Site Name</label>
                <input 
                  type="text" 
                  name="siteName" 
                  value={generalSettings.siteName} 
                  onChange={handleGeneralChange}
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Site Description</label>
                <textarea 
                  name="siteDescription" 
                  value={generalSettings.siteDescription} 
                  onChange={handleGeneralChange}
                  rows="3"
                ></textarea>
              </div>
              
              <div className={styles.formGroup}>
                <label>Contact Email</label>
                <input 
                  type="email" 
                  name="contactEmail" 
                  value={generalSettings.contactEmail} 
                  onChange={handleGeneralChange}
                />
              </div>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Max Upload Size (MB)</label>
                  <input 
                    type="number" 
                    name="maxUploadSize" 
                    value={generalSettings.maxUploadSize} 
                    onChange={handleGeneralChange}
                    min="1"
                    max="50"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label>Default Language</label>
                  <select 
                    name="defaultLanguage" 
                    value={generalSettings.defaultLanguage} 
                    onChange={handleGeneralChange}
                  >
                    <option value="en">English</option>
                    <option value="fr">French</option>
                    <option value="es">Spanish</option>
                    <option value="sw">Swahili</option>
                  </select>
                </div>
              </div>
              
              <div className={styles.formGroup}>
                <label>Timezone</label>
                <select 
                  name="timezone" 
                  value={generalSettings.timezone} 
                  onChange={handleGeneralChange}
                >
                  <option value="UTC">UTC</option>
                  <option value="UTC+3">UTC+3 (East Africa Time)</option>
                  <option value="UTC+1">UTC+1 (Central European Time)</option>
                  <option value="UTC-5">UTC-5 (Eastern Standard Time)</option>
                  <option value="UTC-8">UTC-8 (Pacific Standard Time)</option>
                </select>
              </div>
            </div>
          )}
          
          {activeTab === 'chat' && (
            <div className={styles.settingsSection}>
              <h3>Chat Settings</h3>
              <p className={styles.sectionDescription}>
                Configure AI chat settings and limits for different user tiers.
              </p>
              
              <div className={styles.formGroup}>
                <label>Free Tier Monthly Chat Limit</label>
                <input 
                  type="number" 
                  name="freeTierLimit" 
                  value={chatSettings.freeTierLimit} 
                  onChange={handleChatChange}
                  min="0"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>B Student Monthly Chat Limit</label>
                <input 
                  type="number" 
                  name="bStudentLimit" 
                  value={chatSettings.bStudentLimit} 
                  onChange={handleChatChange}
                  min="0"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>A Student Monthly Chat Limit</label>
                <input 
                  type="number" 
                  name="aStudentLimit" 
                  value={chatSettings.aStudentLimit} 
                  onChange={handleChatChange}
                  min="0"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>AI Model</label>
                <select 
                  name="aiModel" 
                  value={chatSettings.aiModel} 
                  onChange={handleChatChange}
                >
                  <option value="gpt-3.5-turbo">GPT-3.5 Turbo</option>
                  <option value="gpt-4">GPT-4</option>
                  <option value="claude-3-sonnet">Claude 3 Sonnet</option>
                  <option value="claude-3-opus">Claude 3 Opus</option>
                </select>
              </div>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Max Tokens</label>
                  <input 
                    type="number" 
                    name="maxTokens" 
                    value={chatSettings.maxTokens} 
                    onChange={handleChatChange}
                    min="100"
                    max="8000"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label>Temperature</label>
                  <input 
                    type="number" 
                    name="temperature" 
                    value={chatSettings.temperature} 
                    onChange={handleChatChange}
                    min="0"
                    max="1"
                    step="0.1"
                  />
                </div>
              </div>
            </div>
          )}
          
          {activeTab === 'payment' && (
            <div className={styles.settingsSection}>
              <h3>Payment Settings</h3>
              <p className={styles.sectionDescription}>
                Configure payment methods and subscription pricing.
              </p>
              
              <div className={styles.formGroup}>
                <label>Currency</label>
                <select 
                  name="currency" 
                  value={paymentSettings.currency} 
                  onChange={handlePaymentChange}
                >
                  <option value="KES">KES (Kenyan Shilling)</option>
                  <option value="USD">USD (US Dollar)</option>
                  <option value="EUR">EUR (Euro)</option>
                  <option value="GBP">GBP (British Pound)</option>
                </select>
              </div>
              
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>B Student Price</label>
                  <input 
                    type="number" 
                    name="bStudentPrice" 
                    value={paymentSettings.bStudentPrice} 
                    onChange={handlePaymentChange}
                    min="0"
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label>A Student Price</label>
                  <input 
                    type="number" 
                    name="aStudentPrice" 
                    value={paymentSettings.aStudentPrice} 
                    onChange={handlePaymentChange}
                    min="0"
                  />
                </div>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    name="mpesaEnabled" 
                    checked={paymentSettings.mpesaEnabled} 
                    onChange={handlePaymentChange}
                  />
                  Enable M-Pesa Payments
                </label>
              </div>
              
              {paymentSettings.mpesaEnabled && (
                <>
                  <div className={styles.formGroup}>
                    <label>M-Pesa Business Short Code</label>
                    <input 
                      type="text" 
                      name="mpesaBusinessShortCode" 
                      value={paymentSettings.mpesaBusinessShortCode} 
                      onChange={handlePaymentChange}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label>M-Pesa Callback URL</label>
                    <input 
                      type="text" 
                      name="mpesaCallbackUrl" 
                      value={paymentSettings.mpesaCallbackUrl} 
                      onChange={handlePaymentChange}
                    />
                  </div>
                </>
              )}
            </div>
          )}
          
          {activeTab === 'notifications' && (
            <div className={styles.settingsSection}>
              <h3>Notification Settings</h3>
              <p className={styles.sectionDescription}>
                Configure which events trigger notifications for administrators.
              </p>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    name="emailNotifications" 
                    checked={notificationSettings.emailNotifications} 
                    onChange={handleNotificationChange}
                  />
                  Enable Email Notifications
                </label>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    name="paymentNotifications" 
                    checked={notificationSettings.paymentNotifications} 
                    onChange={handleNotificationChange}
                  />
                  Payment Notifications
                </label>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    name="newUserNotifications" 
                    checked={notificationSettings.newUserNotifications} 
                    onChange={handleNotificationChange}
                  />
                  New User Registrations
                </label>
              </div>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    name="noteSubmissionNotifications" 
                    checked={notificationSettings.noteSubmissionNotifications} 
                    onChange={handleNotificationChange}
                  />
                  Note Submissions
                </label>
              </div>
            </div>
          )}
          
          {activeTab === 'security' && (
            <div className={styles.settingsSection}>
              <h3>Security Settings</h3>
              <p className={styles.sectionDescription}>
                Configure security settings for your platform.
              </p>
              
              <div className={styles.formGroup}>
                <label className={styles.checkboxLabel}>
                  <input 
                    type="checkbox" 
                    name="twoFactorAuth" 
                    checked={true} 
                    onChange={() => {}}
                  />
                  Require Two-Factor Authentication for Admins
                </label>
              </div>
              
              <div className={styles.formGroup}>
                <label>Session Timeout (minutes)</label>
                <input 
                  type="number" 
                  name="sessionTimeout" 
                  value={60} 
                  min="5"
                  max="1440"
                />
              </div>
              
              <div className={styles.formGroup}>
                <label>Password Policy</label>
                <select name="passwordPolicy">
                  <option value="strong">Strong (8+ chars, uppercase, lowercase, number, symbol)</option>
                  <option value="medium">Medium (8+ chars, mix of letters and numbers)</option>
                  <option value="basic">Basic (6+ chars)</option>
                </select>
              </div>
              
              <div className={styles.formGroup}>
                <button className={styles.dangerButton}>
                  <Refresh /> Reset All API Keys
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      
      <div className={styles.settingsFooter}>
        {saveMessage && (
          <div className={`${styles.saveMessage} ${styles[saveMessage.type]}`}>
            {saveMessage.text}
          </div>
        )}
        
        <button 
          className={`${styles.actionButton} ${styles.primary}`}
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? 'Saving...' : (
            <>
              <Save /> Save Settings
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default Settings; 