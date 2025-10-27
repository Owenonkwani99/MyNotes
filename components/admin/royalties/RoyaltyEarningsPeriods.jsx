import React, { useState, useEffect } from 'react';
import styles from '../../../assets/styles/admin/royalties.module.css';
import {
  Search,
  FilterList,
  Add,
  MoreVert,
  Edit,
  Delete,
  Visibility,
  GetApp,
  Print
} from '@mui/icons-material';

const RoyaltyEarningsPeriods = () => {
  const [loading, setLoading] = useState(true);
  const [periods, setPeriods] = useState([]);
  const [showActions, setShowActions] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState(null);
  const [filters, setFilters] = useState({
    year: 'all',
    quarter: 'all',
    status: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Simulate API call to fetch period data
    setTimeout(() => {
      const mockPeriods = [
        {
          id: 1,
          name: 'Q1 2024',
          startDate: '2024-01-01',
          endDate: '2024-03-31',
          totalEarnings: 15000.00,
          totalUsers: 50,
          totalNotes: 250,
          status: 'completed',
          processedAt: '2024-04-01'
        },
        // Add more mock data as needed
      ];
      setPeriods(mockPeriods);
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

  const handlePeriodAction = (action, id) => {
    // Implement period actions (view, export, print)
    console.log(`${action} period with id: ${id}`);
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
    <div className={styles.periodsContainer}>
      <div className={styles.actionBar}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search periods..." 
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
        </div>
      </div>
      
      {showFilters && (
        <div className={styles.filtersContainer}>
          <div className={styles.filterGroup}>
            <label>Year:</label>
            <select 
              name="year" 
              value={filters.year}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All Years</option>
              <option value="2024">2024</option>
              <option value="2023">2023</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>Quarter:</label>
            <select 
              name="quarter" 
              value={filters.quarter}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All Quarters</option>
              <option value="q1">Q1</option>
              <option value="q2">Q2</option>
              <option value="q3">Q3</option>
              <option value="q4">Q4</option>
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
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
      )}

      <div className={styles.contentCard}>
        {loading ? (
          <div className={styles.loading}>Loading period data...</div>
        ) : (
          <div className={styles.periodsTable}>
            <div className={styles.tableHeader}>
              <div className={styles.tableCell}>Period</div>
              <div className={styles.tableCell}>Date Range</div>
              <div className={styles.tableCell}>Total Earnings</div>
              <div className={styles.tableCell}>Users</div>
              <div className={styles.tableCell}>Notes</div>
              <div className={styles.tableCell}>Status</div>
              <div className={styles.tableCell}>Processed Date</div>
              <div className={styles.tableCell}>Actions</div>
            </div>
            
            <div className={styles.tableBody}>
              {periods.map(period => (
                <div key={period.id} className={styles.tableRow}>
                  <div className={styles.tableCell}>{period.name}</div>
                  <div className={styles.tableCell}>
                    {formatDate(period.startDate)} - {formatDate(period.endDate)}
                  </div>
                  <div className={styles.tableCell}>{formatCurrency(period.totalEarnings)}</div>
                  <div className={styles.tableCell}>{period.totalUsers}</div>
                  <div className={styles.tableCell}>{period.totalNotes}</div>
                  <div className={styles.tableCell}>
                    <span className={`${styles.statusBadge} ${styles[period.status]}`}>
                      {period.status}
                    </span>
                  </div>
                  <div className={styles.tableCell}>
                    {period.processedAt ? formatDate(period.processedAt) : '-'}
                  </div>
                  <div className={styles.tableCell}>
                    <div className={styles.actionsCell}>
                      <button 
                        className={styles.actionMenuButton}
                        onClick={() => setShowActions(showActions === period.id ? null : period.id)}
                      >
                        <MoreVert />
                      </button>
                      
                      {showActions === period.id && (
                        <div className={styles.actionMenu}>
                          <button onClick={() => handlePeriodAction('view', period.id)}>
                            <Visibility fontSize="small" /> View Details
                          </button>
                          <button onClick={() => handlePeriodAction('export', period.id)}>
                            <GetApp fontSize="small" /> Export
                          </button>
                          <button onClick={() => handlePeriodAction('print', period.id)}>
                            <Print fontSize="small" /> Print Report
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

export default RoyaltyEarningsPeriods;
