import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../../assets/styles/dashboard/subscriptionHistory.module.css';
import { useAuth } from '../../context/AuthContext';
import DescriptionIcon from '@mui/icons-material/Description';
import DateRangeIcon from '@mui/icons-material/DateRange';
import PaymentIcon from '@mui/icons-material/Payment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ScheduleIcon from '@mui/icons-material/Schedule';
import ErrorIcon from '@mui/icons-material/Error';

const SubscriptionHistory = () => {
  const { user } = useAuth();
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/subscription', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch payment history');
        }
        
        const data = await response.json();
        setPayments(data.payments || []);
      } catch (error) {
        console.error('Error fetching payment history:', error);
        setError('Failed to load payment history. Please try refreshing the page.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchPayments();
  }, []);

  // Format date in readable format
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `KES ${parseFloat(amount).toFixed(0)}`;
  };
  
  // Get status icon
  const StatusIcon = ({ status }) => {
    if (status === 'completed') {
      return <CheckCircleIcon className={styles.successIcon} />;
    } else if (status === 'pending') {
      return <ScheduleIcon className={styles.pendingIcon} />;
    } else {
      return <ErrorIcon className={styles.errorIcon} />;
    }
  };

  if (loading) {
    return (
      <div className={styles.loading}>
        Loading payment history...
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.error}>
        <ErrorIcon /> {error}
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h2>Payment History</h2>
        <Link href="/dashboard/subscription">
          Manage Subscription
        </Link>
      </div>
      
      {payments.length === 0 ? (
        <div className={styles.noData}>
          <DescriptionIcon />
          <p>No payment history found</p>
        </div>
      ) : (
        <div className={styles.historyList}>
          {payments.map((payment) => (
            <div key={payment.id} className={styles.historyItem}>
              <div className={styles.paymentInfo}>
                <div className={styles.tierName}>
                  <span className={styles.label}>Tier:</span>
                  <span className={styles.value}>{payment.tierName}</span>
                </div>
                <div className={styles.amount}>
                  <span className={styles.label}>Amount:</span>
                  <span className={styles.value}>{formatCurrency(payment.amount)}</span>
                </div>
              </div>
              
              <div className={styles.paymentMeta}>
                <div className={styles.date}>
                  <DateRangeIcon />
                  <span>{formatDate(payment.createdAt)}</span>
                </div>
                <div className={styles.method}>
                  <PaymentIcon />
                  <span>{payment.method || 'M-Pesa'}</span>
                </div>
                <div className={`${styles.status} ${styles[payment.status]}`}>
                  <StatusIcon status={payment.status} />
                  <span>{payment.status.charAt(0).toUpperCase() + payment.status.slice(1)}</span>
                </div>
              </div>
              
              {payment.transactionId && (
                <div className={styles.transaction}>
                  <span className={styles.label}>Transaction ID:</span>
                  <span className={styles.value}>{payment.transactionId}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      <div className={styles.footer}>
        <p>All payments are processed securely via M-Pesa.</p>
        <p>For payment issues, please contact <a href="mailto:support@mynotes-ai.com">support@mynotes-ai.com</a></p>
      </div>
    </div>
  );
};

export default SubscriptionHistory;
