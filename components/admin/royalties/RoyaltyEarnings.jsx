import React, { useState, useEffect } from 'react';
import styles from '../../../assets/styles/admin/royalties.module.css';
import {
  Search,
  FilterList,
  Add,
  MoreVert,
  Edit,
  Delete,
  Visibility
} from '@mui/icons-material';
import Link from 'next/link';

const RoyaltyEarnings = () => {
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState([]);
  const [showActions, setShowActions] = useState(null);
  const [filters, setFilters] = useState({
    period: 'all',
    status: 'all',
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Simulate API call to fetch earnings data
    setTimeout(() => {
      const mockEarnings = [
        {
          id: 1,
          userEmail: 'john.doe@example.com',
          period: 'Q1 2024',
          amount: 1500.00,
          notesCount: 25,
          totalViews: 2500,
          status: 'paid',
          paidAt: '2024-03-31'
        },
        // Add more mock data as needed
      ];
      setEarnings(mockEarnings);
      setLoading(false);
    }, 1000);
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEarningAction = (action, id) => {
    // Implement earnings actions (view, edit, delete)
    console.log(`${action} earning with id: ${id}`);
    setShowActions(null);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className={styles.earningsContainer}>
      <div className={styles.actionBar}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search earnings..." 
            className={styles.searchInput} 
          />
        </div>
        
        <div className={styles.filterSection}>
          <button 
            className={styles.filterButton}
            onClick={() => setShowFilters(!showFilters)}
          >
            <FilterList /> Filters
          </button>
          
          <Link href="/admin/royalties/periods" className={`${styles.actionButton} ${styles.primary}`}>
            <Add /> Create Period
          </Link>
        </div>
      </div>
      
      {showFilters && (
        <div className={styles.filtersContainer}>
          <div className={styles.filterGroup}>
            <label>Period:</label>
            <select 
              name="period" 
              value={filters.period}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All Periods</option>
              <option value="q1-2024">Q1 2024</option>
              <option value="q4-2023">Q4 2023</option>
              <option value="q3-2023">Q3 2023</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>Status:</label>
            <select 
              name="status" 
              value={filters.status}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>
      )}

      <div className={styles.contentCard}>
        {loading ? (
          <div className={styles.loading}>Loading earnings data...</div>
        ) : (
          <div className={styles.earningsTable}>
            <div className={styles.tableHeader}>
              <div className={styles.tableCell}>User</div>
              <div className={styles.tableCell}>Period</div>
              <div className={styles.tableCell}>Amount</div>
              <div className={styles.tableCell}>Notes</div>
              <div className={styles.tableCell}>Views</div>
              <div className={styles.tableCell}>Status</div>
              <div className={styles.tableCell}>Paid Date</div>
              <div className={styles.tableCell}>Actions</div>
            </div>
            
            <div className={styles.tableBody}>
              {earnings.map(earning => (
                <div key={earning.id} className={styles.tableRow}>
                  <div className={styles.tableCell}>{earning.userEmail}</div>
                  <div className={styles.tableCell}>{earning.period}</div>
                  <div className={styles.tableCell}>{formatCurrency(earning.amount)}</div>
                  <div className={styles.tableCell}>{earning.notesCount}</div>
                  <div className={styles.tableCell}>{earning.totalViews}</div>
                  <div className={styles.tableCell}>
                    <span className={`${styles.statusBadge} ${styles[earning.status]}`}>
                      {earning.status}
                    </span>
                  </div>
                  <div className={styles.tableCell}>
                    {earning.paidAt ? formatDate(earning.paidAt) : '-'}
                  </div>
                  <div className={styles.tableCell}>
                    <div className={styles.actionsCell}>
                      <button 
                        className={styles.actionMenuButton}
                        onClick={() => setShowActions(showActions === earning.id ? null : earning.id)}
                      >
                        <MoreVert />
                      </button>
                      
                      {showActions === earning.id && (
                        <div className={styles.actionMenu}>
                          <button onClick={() => handleEarningAction('view', earning.id)}>
                            <Visibility fontSize="small" /> View Details
                          </button>
                          <button onClick={() => handleEarningAction('edit', earning.id)}>
                            <Edit fontSize="small" /> Edit
                          </button>
                          <button 
                            onClick={() => handleEarningAction('delete', earning.id)}
                            className={styles.deleteButton}
                          >
                            <Delete fontSize="small" /> Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RoyaltyEarnings;
