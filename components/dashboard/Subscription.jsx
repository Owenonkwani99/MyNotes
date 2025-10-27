import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../assets/styles/dashboard/subscription.module.css';
import { useAuth } from '../../context/AuthContext';
import SettingsIcon from '@mui/icons-material/Settings';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import ReceiptIcon from '@mui/icons-material/Receipt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import InfoIcon from '@mui/icons-material/Info';
import DateRangeIcon from '@mui/icons-material/DateRange';
import AccessTimeIcon from '@mui/icons-material/AccessTime';

const Subscription = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [subscriptionData, setSubscriptionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancellationOption, setCancellationOption] = useState('endOfPeriod');
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const fetchSubscriptionData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/subscription', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch subscription data');
        }
        
        const data = await response.json();
        setSubscriptionData(data);
      } catch (error) {
        console.error('Error fetching subscription data:', error);
        setError('Failed to load subscription data. Please try refreshing the page.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchSubscriptionData();
  }, []);

  // Format date in readable format
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };
  
  // Calculate days remaining in subscription
  const calculateDaysRemaining = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };
  
  // Handle cancel subscription
  const handleCancelSubscription = async () => {
    setProcessing(true);
    setError('');
    
    try {
      const response = await fetch('/api/subscription/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          immediateDowngrade: cancellationOption === 'immediate'
        })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to cancel subscription');
      }
      
      // Refresh subscription data
      const updatedDataResponse = await fetch('/api/subscription', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (updatedDataResponse.ok) {
        const updatedData = await updatedDataResponse.json();
        setSubscriptionData(updatedData);
      }
      
      setShowCancelModal(false);
      
      // If immediate downgrade, refresh the user context
      if (cancellationOption === 'immediate') {
        // After a short delay, reload the page to update the UI with new tier
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      }
    } catch (error) {
      console.error('Error cancelling subscription:', error);
      setError(error.message || 'Failed to cancel subscription. Please try again.');
    } finally {
      setProcessing(false);
    }
  };
  
  // Render loading state
  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading subscription details...</p>
      </div>
    );
  }
  
  // Get tier badge class
  const getTierBadgeClass = (tierName) => {
    switch (tierName) {
      case 'A Student': return styles.tierBadgePremium;
      case 'B Student': return styles.tierBadgeBasic;
      default: return styles.tierBadgeFree;
    }
  };

  return (
    <div className={styles.subscriptionContainer}>
      <div className={styles.subscriptionHeader}>
        <div className={styles.headerTitle}>
          <h1>Your Subscription</h1>
          <p>Manage your plan and payment history</p>
        </div>
        
        <Link href="/dashboard/profile" className={styles.settingsButton}>
          <SettingsIcon /> Back to Profile
        </Link>
      </div>
      
      {error && (
        <div className={styles.errorMessage}>
          <InfoIcon /> {error}
        </div>
      )}
      
      <div className={styles.subscriptionInfo}>
        <div className={styles.currentPlan}>
          <div className={styles.planHeader}>
            <h2>Current Plan</h2>
            <span className={`${styles.tierBadge} ${getTierBadgeClass(user?.userTier)}`}>
              {user?.userTier || 'Free'}
            </span>
          </div>
          
          {subscriptionData?.subscription ? (
            <div className={styles.planDetails}>
              <div className={styles.detailRow}>
                <DateRangeIcon />
                <div className={styles.detailContent}>
                  <span className={styles.detailLabel}>Started on</span>
                  <span className={styles.detailValue}>
                    {formatDate(subscriptionData.subscription.startDate)}
                  </span>
                </div>
              </div>
              
              <div className={styles.detailRow}>
                <AccessTimeIcon />
                <div className={styles.detailContent}>
                  <span className={styles.detailLabel}>Valid until</span>
                  <span className={styles.detailValue}>
                    {formatDate(subscriptionData.subscription.endDate)}
                  </span>
                </div>
              </div>
              
              <div className={styles.detailRow}>
                <InfoIcon />
                <div className={styles.detailContent}>
                  <span className={styles.detailLabel}>Status</span>
                  <span className={styles.detailValue}>
                    {subscriptionData.subscription.isActive ? (
                      <span className={styles.activeStatus}>
                        <CheckCircleIcon /> Active
                      </span>
                    ) : (
                      <span className={styles.inactiveStatus}>
                        <CancelIcon /> Inactive
                      </span>
                    )}
                  </span>
                </div>
              </div>
              
              <div className={styles.detailRow}>
                <CreditCardIcon />
                <div className={styles.detailContent}>
                  <span className={styles.detailLabel}>Auto-renew</span>
                  <span className={styles.detailValue}>
                    {subscriptionData.subscription.autoRenew ? 'On' : 'Off'}
                  </span>
                </div>
              </div>
              
              {subscriptionData.subscription.isActive && (
                <div className={styles.timeRemaining}>
                  <div className={styles.progressBar}>
                    <div 
                      className={styles.progressFill} 
                      style={{ 
                        width: `${100 - (calculateDaysRemaining(subscriptionData.subscription.endDate) / 30) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <p>{calculateDaysRemaining(subscriptionData.subscription.endDate)} days remaining</p>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.freeUserMessage}>
              <p>You're currently on the Free tier. Upgrade to access premium features!</p>
            </div>
          )}
          
          <div className={styles.planActions}>
            {user?.userTier === 'Free' ? (
              <Link href="/dashboard/upgrade" className={styles.upgradeButton}>
                Upgrade Your Plan
              </Link>
            ) : subscriptionData?.subscription?.isActive ? (
              <>
                <Link href="/dashboard/upgrade" className={styles.changeButton}>
                  Change Plan
                </Link>
                <button 
                  className={styles.cancelButton}
                  onClick={() => setShowCancelModal(true)}
                >
                  Cancel Subscription
                </button>
              </>
            ) : (
              <Link href="/dashboard/upgrade" className={styles.renewButton}>
                Renew Subscription
              </Link>
            )}
          </div>
        </div>
        
        <div className={styles.paymentHistory}>
          <h2>Payment History</h2>
          
          {subscriptionData?.payments && subscriptionData.payments.length > 0 ? (
            <div className={styles.paymentsList}>
              {subscriptionData.payments.map(payment => (
                <div key={payment.id} className={styles.paymentCard}>
                  <div className={styles.paymentInfo}>
                    <div className={styles.paymentDate}>
                      {formatDate(payment.createdAt)}
                    </div>
                    <div className={styles.paymentDetails}>
                      <div className={styles.paymentPlan}>
                        <span className={styles.paymentLabel}>Plan:</span>
                        <span className={styles.paymentValue}>{payment.tierName}</span>
                      </div>
                      <div className={styles.paymentAmount}>
                        <span className={styles.paymentLabel}>Amount:</span>
                        <span className={styles.paymentValue}>KES {payment.amount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                  <div className={styles.paymentStatus}>
                    <div className={`${styles.statusIndicator} ${styles[payment.status]}`}>
                      {payment.status}
                    </div>
                    <button className={styles.receiptButton}>
                      <ReceiptIcon /> Receipt
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.noPaymentsMessage}>
              <p>No payment records found.</p>
            </div>
          )}
        </div>
      </div>
      
      {/* Cancel Subscription Modal */}
      {showCancelModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>Cancel Subscription</h2>
              <button 
                className={styles.closeButton}
                onClick={() => setShowCancelModal(false)}
                disabled={processing}
              >
                ×
              </button>
            </div>
            
            <div className={styles.modalBody}>
              <p className={styles.modalMessage}>
                Are you sure you want to cancel your {user?.userTier} subscription?
              </p>
              
              <div className={styles.cancellationOptions}>
                <div className={styles.optionCard}>
                  <input
                    type="radio"
                    id="endOfPeriod"
                    name="cancellationType"
                    value="endOfPeriod"
                    checked={cancellationOption === 'endOfPeriod'}
                    onChange={() => setCancellationOption('endOfPeriod')}
                  />
                  <label htmlFor="endOfPeriod" className={styles.optionLabel}>
                    <div className={styles.optionHeader}>
                      <h3>Cancel at end of billing period</h3>
                      <div className={styles.checkmark}>
                        {cancellationOption === 'endOfPeriod' && <CheckCircleIcon />}
                      </div>
                    </div>
                    <p>Your subscription will remain active until {subscriptionData?.subscription ? formatDate(subscriptionData.subscription.endDate) : 'the end of the billing period'}.</p>
                  </label>
                </div>
                
                <div className={styles.optionCard}>
                  <input
                    type="radio"
                    id="immediate"
                    name="cancellationType"
                    value="immediate"
                    checked={cancellationOption === 'immediate'}
                    onChange={() => setCancellationOption('immediate')}
                  />
                  <label htmlFor="immediate" className={styles.optionLabel}>
                    <div className={styles.optionHeader}>
                      <h3>Cancel immediately</h3>
                      <div className={styles.checkmark}>
                        {cancellationOption === 'immediate' && <CheckCircleIcon />}
                      </div>
                    </div>
                    <p>Your subscription will be cancelled immediately and you'll lose access to premium features. No refunds will be issued for the remaining period.</p>
                  </label>
                </div>
              </div>
              
              {error && (
                <div className={styles.modalError}>
                  <InfoIcon /> {error}
                </div>
              )}
            </div>
            
            <div className={styles.modalFooter}>
              <button 
                className={styles.cancelModalButton}
                onClick={() => setShowCancelModal(false)}
                disabled={processing}
              >
                Keep Subscription
              </button>
              <button 
                className={styles.confirmCancelButton}
                onClick={handleCancelSubscription}
                disabled={processing}
              >
                {processing ? 'Processing...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Subscription;
