import styles from '@/assets/styles/admin/royalties.module.css';
import { getServerUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import React, { useState, useEffect } from 'react';
import axios from '@/lib/axios';

// Month names for display
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export default async function AdminRoyaltiesPage() {
  const { user } = await getServerUser();
  if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    redirect('/admin/auth/login');
  }
  return (
      <RoyaltyManagement user={user} />
  );
}

// Move all client logic to a child component
'use client';

function RoyaltyManagement({ user }) {
  const [config, setConfig] = useState({
    downloadWeight: 3.0,
    bookmarkWeight: 1.5,
    completionWeight: 2.0,
    revisitWeight: 1.0,
    ratingWeight: 0.5,
    poolPercentage: 30.0,
    minValidDownloads: 5,
    minValidViews: 10,
    maxPoolPercentage: 7.0
  });
  
  const [periods, setPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [configLoading, setConfigLoading] = useState(true);
  const [calculationInProgress, setCalculationInProgress] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  const [newPeriod, setNewPeriod] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
    totalPool: 10000
  });
  
  useEffect(() => {
    fetchConfig();
    fetchPeriods();
  }, []);
  
  const fetchConfig = async () => {
    setConfigLoading(true);
    try {
      const { data } = await axios.get('/api/admin/royalties/config');
      if (data.config) {
        setConfig(data.config);
      }
      setError(null);
    } catch (error) {
      console.error('Error fetching config:', error);
      setError('Failed to load royalty configuration');
    } finally {
      setConfigLoading(false);
    }
  };
  
  const fetchPeriods = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/admin/royalties/periods');
      setPeriods(data.periods || []);
      setError(null);
    } catch (error) {
      console.error('Error fetching periods:', error);
      setError('Failed to load royalty periods');
    } finally {
      setLoading(false);
    }
  };
  
  const handleConfigChange = (e) => {
    const { name, value } = e.target;
    setConfig(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
  };
  
  const saveConfig = async () => {
    try {
      await axios.put('/api/admin/royalties/config', config);
      setSuccess('Configuration saved successfully');
      setTimeout(() => setSuccess(null), 3000);
      setError(null);
    } catch (error) {
      console.error('Error saving config:', error);
      setError('Error saving configuration');
    }
  };
  
  const handlePeriodChange = (e) => {
    const { name, value } = e.target;
    setNewPeriod(prev => ({
      ...prev,
      [name]: name === 'totalPool' ? parseFloat(value) : parseInt(value, 10)
    }));
  };
  
  const calculatePeriod = async () => {
    setCalculationInProgress(true);
    try {
      await axios.post('/api/admin/royalties/calculate-period', newPeriod);
      setSuccess('Period calculation completed');
      setTimeout(() => setSuccess(null), 3000);
      fetchPeriods();
      setError(null);
    } catch (error) {
      console.error('Error calculating period:', error);
      setError('Error calculating period');
    } finally {
      setCalculationInProgress(false);
    }
  };
  
  const viewPeriodDetails = (periodId) => {
    router.push(`/admin/royalties/periods/${periodId}`);
  };
  
  if (loading && configLoading) {
    return (
      <AdminLayout title="Royalty Management">
        <div className="loading">Loading royalty data...</div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Royalty Management">
      <div className={styles.royaltyManagement}>
        {error && <div className={styles.error}>{error}</div>}
        {success && <div className={styles.success}>{success}</div>}
        
        <section className={styles.configSection}>
          <h2>Royalty Configuration</h2>
          <div className={styles.configForm}>
            <div className={styles.formGroup}>
              <label>Download Weight:</label>
              <input 
                type="number" 
                name="downloadWeight" 
                value={config.downloadWeight} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Bookmark Weight:</label>
              <input 
                type="number" 
                name="bookmarkWeight" 
                value={config.bookmarkWeight} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Completion Weight:</label>
              <input 
                type="number" 
                name="completionWeight" 
                value={config.completionWeight} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Revisit Weight:</label>
              <input 
                type="number" 
                name="revisitWeight" 
                value={config.revisitWeight} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Rating Weight:</label>
              <input 
                type="number" 
                name="ratingWeight" 
                value={config.ratingWeight} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Pool Percentage (% of revenue):</label>
              <input 
                type="number" 
                name="poolPercentage" 
                value={config.poolPercentage} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Min Valid Downloads:</label>
              <input 
                type="number" 
                name="minValidDownloads" 
                value={config.minValidDownloads} 
                onChange={handleConfigChange}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Min Valid Views:</label>
              <input 
                type="number" 
                name="minValidViews" 
                value={config.minValidViews} 
                onChange={handleConfigChange}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Max Pool % Per Note:</label>
              <input 
                type="number" 
                name="maxPoolPercentage" 
                value={config.maxPoolPercentage} 
                onChange={handleConfigChange}
                step="0.1"
              />
            </div>
            
            <button onClick={saveConfig} className={styles.saveButton}>Save Configuration</button>
          </div>
        </section>
        
        <section className={styles.periodSection}>
          <h2>Calculate New Royalty Period</h2>
          <div className={styles.periodForm}>
            <div className={styles.formGroup}>
              <label>Month:</label>
              <select 
                name="month" 
                value={newPeriod.month} 
                onChange={handlePeriodChange}
                className={styles.select}
              >
                {MONTHS.map((month, idx) => (
                  <option key={idx + 1} value={idx + 1}>
                    {month}
                  </option>
                ))}
              </select>
            </div>
            
            <div className={styles.formGroup}>
              <label>Year:</label>
              <input 
                type="number" 
                name="year" 
                value={newPeriod.year} 
                onChange={handlePeriodChange}
                className={styles.input}
              />
            </div>
            
            <div className={styles.formGroup}>
              <label>Total Pool (KES):</label>
              <input 
                type="number" 
                name="totalPool" 
                value={newPeriod.totalPool}
                onChange={handlePeriodChange}
                className={styles.input}
              />
            </div>
            
            <button 
              onClick={calculatePeriod} 
              disabled={calculationInProgress}
              className={styles.calculateButton}
            >
              {calculationInProgress ? 'Calculating...' : 'Calculate Period'}
            </button>
          </div>
        </section>
        
        <section className={styles.periodsList}>
          <h2>Royalty Periods</h2>
          {loading ? (
            <p>Loading periods...</p>
          ) : periods.length === 0 ? (
            <p>No royalty periods found</p>
          ) : (
            <table className={styles.periodsTable}>
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Status</th>
                  <th>Total Pool</th>
                  <th># of Creators</th>
                  <th>Calculated</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {periods.map(period => (
                  <tr key={period.id}>
                    <td>
                      {MONTHS[period.month - 1]} {period.year}
                    </td>
                    <td>
                      <span className={`${styles.status} ${styles[period.status.toLowerCase()]}`}>
                        {period.status}
                      </span>
                    </td>
                    <td>KES {period.totalPool.toLocaleString()}</td>
                    <td>{period._count.creatorEarnings}</td>
                    <td>
                      {period.closedAt ? new Date(period.closedAt).toLocaleDateString() : 'In progress'}
                    </td>
                    <td>
                      <button 
                        onClick={() => viewPeriodDetails(period.id)}
                        className={styles.viewButton}
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};
