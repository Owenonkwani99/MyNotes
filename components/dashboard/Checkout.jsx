"use client";
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../assets/styles/dashboard/checkout.module.css';
import { useAuth } from '../../context/AuthContext';
import LoadingFullScreen from '../ui/LoadingFullScreen';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import LockIcon from '@mui/icons-material/Lock';

const Checkout = ({ selectedTier, billingCycle }) => {
  const router = useRouter();
  const { user, reloadUser } = useAuth();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('idle'); // idle, processing, success, failed
  const [errorMessage, setErrorMessage] = useState('');
  const [tierDetails, setTierDetails] = useState(null);

  // Get tier information based on query parameters if not provided as props
  useEffect(() => {
    if (!selectedTier) {
      // App Router: parse query from window.location
      const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
      const tier = params.get('tier');
      const cycle = params.get('cycle');
      if (tier) {
        setTierDetails({
          name: tier,
          billingCycle: cycle || 'monthly'
        });
      } else {
        // Redirect to upgrade page if no tier is selected
        router.push('/dashboard/upgrade');
      }
    } else {
      setTierDetails({
        name: selectedTier,
        billingCycle: billingCycle || 'monthly'
      });
    }
  }, [router, selectedTier, billingCycle]);
  // Calculate price based on tier and billing cycle
  const calculatePrice = () => {
    if (!tierDetails) return 0;

    // Base prices
    const basePrice = 
      tierDetails.name === 'Free' ? 0 :
      tierDetails.name === 'B Student' ? 135 : 
      tierDetails.name === 'A Student' ? 165 : 0;
    
    // Apply billing cycle multipliers
    if (tierDetails.billingCycle === 'yearly') {
      return basePrice * 12 * 0.85; // 15% discount for annual billing
    } else if (tierDetails.billingCycle === 'semester') {
      return basePrice * 4 * 0.9; // 10% discount for semester (4 months)
    } else {
      return basePrice; // monthly billing
    }
  };
  
  // Get cycle duration in text
  const getCycleDuration = () => {
    if (!tierDetails) return '';
    
    if (tierDetails.billingCycle === 'yearly') {
      return '12 months';
    } else if (tierDetails.billingCycle === 'semester') {
      return '4 months';
    } else {
      return '1 month';
    }
  };

  // Format currency
  const formatCurrency = (amount) => {
    return `KES ${amount.toFixed(0)}`;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!phoneNumber || phoneNumber.trim().length < 10) {
      setErrorMessage('Please enter a valid phone number');
      return;
    }
    
    setPaymentStatus('processing');
    setErrorMessage('');
    
    try {
      const response = await fetch('/api/subscription/payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          tierName: tierDetails.name,
          billingCycle: tierDetails.billingCycle,
          phoneNumber: phoneNumber
        })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to process payment');
      }
      
      setPaymentStatus('success');
      
      // Immediately start updating account
      setTimeout(async () => {
        try {
          await reloadUser(); // Refresh user data with new tier
          router.push('/dashboard');
        } catch (reloadError) {
          console.error('Failed to reload user data:', reloadError);
          // Still redirect even if reload fails
          router.push('/dashboard');
        }
      }, 1500); // Wait 1.5 seconds to show success message briefly
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('failed');
      setErrorMessage(error.message || 'Payment processing failed. Please try again.');
    }
  };
  
  // Show full screen loading during user reload or when loading checkout
  if (paymentStatus === 'success' || !tierDetails) {
    const message = paymentStatus === 'success' 
      ? "Updating your account..." 
      : "Loading checkout...";
    return <LoadingFullScreen message={message} />;
  }

  // Format billing cycle text
  const formatBillingCycle = () => {
    switch(tierDetails.billingCycle) {
      case 'yearly': return 'Annual';
      case 'semester': return 'Semester (4 months)';
      default: return 'Monthly';
    }
  };
  
  return (
    <div className={styles.checkoutContainer}>
      <div className={styles.header}>
        <button 
          className={styles.backButton}
          onClick={() => router.push('/dashboard/upgrade')}
        >
          <ArrowBackIcon /> Back to Plans
        </button>
      </div>
      
      <div className={styles.checkoutCard}>
        <div className={styles.checkoutHeader}>
          <h2>Complete Your Purchase</h2>
          <div className={styles.secureLabel}>
            <LockIcon /> Secure Checkout
          </div>
        </div>
        
        <div className={styles.orderSummary}>
          <h3>Order Summary</h3>
          <div className={styles.orderDetails}>
            <div className={styles.orderRow}>
              <span>Plan:</span>
              <span>{tierDetails.name}</span>
            </div>
            <div className={styles.orderRow}>
              <span>Billing:</span>
              <span>{formatBillingCycle()}</span>
            </div>
            <div className={styles.orderRow}>
              <span>Amount:</span>
              <span className={styles.orderAmount}>{formatCurrency(calculatePrice())}</span>
            </div>
          </div>
        </div>
        
        {paymentStatus === 'failed' ? (
          <div className={styles.errorMessage}>
            <ErrorIcon />
            <h3>Payment Failed</h3>
            <p>{errorMessage}</p>
            <button 
              className={styles.retryButton}
              onClick={() => setPaymentStatus('idle')}
            >
              Try Again
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className={styles.paymentForm}>
            <div className={styles.formGroup}>
              <label htmlFor="phoneNumber">M-Pesa Phone Number</label>
              <input
                type="text"
                id="phoneNumber"
                placeholder="2547XX XXX XXX"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={paymentStatus === 'processing'}
                required
              />
              <p className={styles.formHelp}>We'll send the payment request to this number</p>
              {errorMessage && <p className={styles.errorText}>{errorMessage}</p>}
            </div>
            {!phoneNumber.startsWith('254') && phoneNumber.length > 0 && (
              <p className={styles.errorText}>Phone number must start with 254</p>
            )}
            <button
              type="submit"
              className={styles.paymentButton}
              disabled={
                paymentStatus === 'processing' ||
                !phoneNumber.startsWith('254')
              }
            >
              {paymentStatus === 'processing' ? 'Processing...' : `Pay ${formatCurrency(calculatePrice())}`}
            </button>
          </form>
        )}
      </div>
      
      <div className={styles.securityInfo}>
        <p>Your payment is secured with encryption. We do not store your M-Pesa PIN or password.</p>
        <p>By proceeding, you agree to our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
      </div>
    </div>
  );
};

export default Checkout;
