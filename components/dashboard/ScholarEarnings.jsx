import React, { useState, useEffect } from 'react';
import axios from '../../lib/axios';
import styles from '../../assets/styles/dashboard/scholarearnings.module.css';
import { format } from 'date-fns';

// MUI icons
import PaidIcon from '@mui/icons-material/Paid';
import BarChartIcon from '@mui/icons-material/BarChart';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import DownloadIcon from '@mui/icons-material/Download';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';

const ScholarEarnings = ({ userTier }) => {
  const [earnings, setEarnings] = useState([]);
  const [noteMetrics, setNoteMetrics] = useState([]);
  const [activeTab, setActiveTab] = useState('earnings');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statsData, setStatsData] = useState({
    totalEarnings: 0,
    pendingPayment: 0,
    totalDownloads: 0,
    totalBookmarks: 0
  });
  
  useEffect(() => {
    fetchEarnings();
  }, []);
  const fetchEarnings = async () => {
    setLoading(true);
    setError(null);
    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }
      
      const response = await fetch('/api/scholar/earnings', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('API Error Response:', errorData);
        throw new Error(errorData.message || 'Failed to fetch earnings data');
      }
      
      const data = await response.json();
      console.log('Earnings data:', data);
      
      // Check if data.earnings is available and valid
      if (!data.earnings || !Array.isArray(data.earnings)) {
        console.warn('No earnings data or invalid format received:', data);
        setEarnings([]);
      } else {
        setEarnings(data.earnings);
      }
      
      // Set statsData to be used in the engagement summary even if earnings are empty
      setStatsData(data.stats || { totalEarnings: 0, pendingPayment: 0, totalDownloads: 0, totalBookmarks: 0 });
    } catch (error) {
      console.error('Error fetching earnings:', error);
      setError(`Failed to load earnings data: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
    const fetchNoteMetrics = async () => {
    if (noteMetrics.length > 0) return; // Don't reload if we already have data
    
    setLoading(true);
    setError(null);
    try {
      // Get token from localStorage
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication token not found');
      }
      
      const response = await fetch('/api/scholar/note-metrics', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch note metrics');
      }
      
      const data = await response.json();
      console.log('Note metrics data:', data);
      setNoteMetrics(data.metrics || []);
    } catch (error) {
      console.error('Error fetching note metrics:', error);
      setError(`Failed to load note metrics: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };
  
  const handleTabChange = (tab) => {
    setActiveTab(tab);
    if (tab === 'metrics') {
      fetchNoteMetrics();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return format(new Date(dateString), 'MMM dd, yyyy');
  };
  
  const formatCurrency = (amount) => {
    return `KES ${amount.toFixed(2)}`;
  };

  const renderStatusBadge = (isPaid) => {
    return (
      <span className={`${styles.statusBadge} ${isPaid ? styles.paid : styles.pending}`}>
        {isPaid ? 'Paid' : 'Pending'}
      </span>
    );
  };
  
  return (
    <div className={styles.earningsContainer}>
      <div className={styles.header}>
        <h1>Scholar Earnings</h1>
        <button onClick={fetchEarnings} className={styles.refreshButton}>
          <RefreshIcon /> Refresh
        </button>
      </div>
      
      <div className={styles.tabs}>
        <button 
          className={`${styles.tabButton} ${activeTab === 'earnings' ? styles.active : ''}`} 
          onClick={() => handleTabChange('earnings')}
        >
          <PaidIcon /> Earnings
        </button>
        <button 
          className={`${styles.tabButton} ${activeTab === 'metrics' ? styles.active : ''}`} 
          onClick={() => handleTabChange('metrics')}
        >
          <BarChartIcon /> Content Metrics
        </button>
      </div>
      
      {error && (
        <div className={styles.error}>
          <ErrorOutlineIcon className={styles.errorIcon} />
          <span>{error}</span>
        </div>
      )}
      
      {activeTab === 'earnings' && (
        <div className={styles.earningsTab}>
          {loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <p>Loading earnings...</p>
            </div>          ) : earnings.length === 0 ? (
            <div className={styles.earningsContainer}>
              <div className={styles.statsCards}>
                <div className={styles.statCard}>
                  <h3>Total Earnings</h3>
                  <div className={styles.statValue}>
                    <PaidIcon className={styles.statIcon} />
                    <span>{formatCurrency(statsData.totalEarnings || 0)}</span>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <h3>Pending Payment</h3>
                  <div className={styles.statValue}>
                    <MonetizationOnIcon className={styles.statIcon} />
                    <span>{formatCurrency(statsData.pendingPayment || 0)}</span>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <h3>Total Downloads</h3>
                  <div className={styles.statValue}>
                    <DownloadIcon className={styles.statIcon} />
                    <span>{statsData.totalDownloads || 0}</span>
                  </div>
                </div>
                <div className={styles.statCard}>
                  <h3>Total Bookmarks</h3>
                  <div className={styles.statValue}>
                    <BookmarkIcon className={styles.statIcon} />
                    <span>{statsData.totalBookmarks || 0}</span>
                  </div>
                </div>
              </div>
              
              <div className={styles.emptyState}>
                <PaidIcon className={styles.emptyIcon} />
                <h3>No earnings records yet</h3>
                <p>Your earnings will appear here once your content starts generating royalties and the monthly calculations are processed.</p>
                <div className={styles.tipContainer}>
                  <HelpOutlineIcon className={styles.tipIcon} />
                  <p>
                    <strong>Tip:</strong> Upload high-quality notes to attract more downloads and increase your earnings.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.tableContainer}>              <table className={styles.dataTable}>
                <thead>
                  <tr>
                    <th>Period</th>
                    <th>Content Engagement</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {earnings.map(earning => {
                    // Add safety checks for missing data
                    if (!earning || !earning.period) {
                      console.warn('Invalid earning data:', earning);
                      return null;
                    }
                    
                    try {
                      return (                        <tr key={earning.id}>
                          <td>
                            {earning.id === 'placeholder' ? 'Current Period' : 
                             new Date(0, (earning.period.month || 1) - 1).toLocaleString('default', { month: 'long' }) + ' ' + (earning.period.year || 'N/A')}
                          </td>
                          <td>
                            <div className={styles.engagementSummary}>
                              <span className={styles.engagementMetric}>
                                <DownloadIcon className={styles.smallIcon} /> {statsData?.totalDownloads || 0}
                              </span>
                              <span className={styles.engagementMetric}>
                                <BookmarkIcon className={styles.smallIcon} /> {statsData?.totalBookmarks || 0}
                              </span>
                            </div>
                          </td>
                          <td>{formatCurrency(earning.earnings || 0)}</td>
                          <td>{renderStatusBadge(earning.isPaid || false)}</td>
                        </tr>
                      );
                    } catch (error) {
                      console.error('Error rendering earning row:', error, earning);
                      return null;
                    }
                  }).filter(Boolean)}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      
      {activeTab === 'metrics' && (
        <div className={styles.metricsTab}>
          {loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner}></div>
              <p>Loading metrics...</p>
            </div>
          ) : noteMetrics.length === 0 ? (
            <div className={styles.emptyState}>
              <BarChartIcon className={styles.emptyIcon} />
              <h3>No metrics data available</h3>
              <p>Metrics will appear here once your content starts getting engagement.</p>
            </div>
          ) : (
            <div className={styles.tableContainer}>              <table className={styles.dataTable}>                <thead>
                  <tr>
                    <th>Note Title</th>
                    <th>Course Code</th>
                    <th>Downloads</th>
                    <th>Bookmarks</th>
                    <th>Views</th>
                    <th>Completions</th>
                    <th>Last Activity</th>
                  </tr>
                </thead><tbody>
                  {noteMetrics.map(metric => (
                    <tr key={metric.id}>
                      <td>{metric.title}</td>
                      <td>{metric.courseCode || 'N/A'}</td>
                      <td>{metric.downloads || 0}</td>
                      <td>{metric.bookmarks || 0}</td>
                      <td>{metric.validViews || 0}</td>
                      <td>{metric.validCompletions || 0}</td>
                      <td>{formatDate(metric.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ScholarEarnings;
