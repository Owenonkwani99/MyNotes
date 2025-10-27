import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/admin/paymentsmanagement.module.css';
import { 
  Search, FilterList, MoreVert, Visibility, 
  CheckCircle, Cancel, Receipt, ArrowDownward,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';

const PaymentsManagement = () => {
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState([]);
  const [showActions, setShowActions] = useState(null);
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    tier: 'all',
    dateRange: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Simulate API call to fetch payments
    setTimeout(() => {
      const mockPayments = [
        {
          id: 'PAY-1234567890',
          user: 'john.doe@example.com',
          amount: 1000,
          tier: 'A Student',
          status: 'completed',
          paymentMethod: 'M-Pesa',
          transactionId: 'MPESA123456',
          date: '2023-10-15T10:30:00Z'
        },
        {
          id: 'PAY-2345678901',
          user: 'jane.smith@example.com',
          amount: 500,
          tier: 'B Student',
          status: 'completed',
          paymentMethod: 'M-Pesa',
          transactionId: 'MPESA234567',
          date: '2023-10-12T09:15:00Z'
        },
        {
          id: 'PAY-3456789012',
          user: 'alex.johnson@example.com',
          amount: 1000,
          tier: 'A Student',
          status: 'pending',
          paymentMethod: 'M-Pesa',
          transactionId: 'MPESA345678',
          date: '2023-10-18T16:20:00Z'
        },
        {
          id: 'PAY-4567890123',
          user: 'sarah.williams@example.com',
          amount: 500,
          tier: 'B Student',
          status: 'completed',
          paymentMethod: 'M-Pesa',
          transactionId: 'MPESA456789',
          date: '2023-10-05T08:40:00Z'
        },
        {
          id: 'PAY-5678901234',
          user: 'michael.brown@example.com',
          amount: 1000,
          tier: 'A Student',
          status: 'failed',
          paymentMethod: 'M-Pesa',
          transactionId: 'MPESA567890',
          date: '2023-10-17T14:10:00Z'
        }
      ];
      
      setPayments(mockPayments);
      setLoading(false);
    }, 1000);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return `KES ${amount.toFixed(2)}`;
  };

  const handlePaymentAction = (action, paymentId) => {
    console.log(`Action: ${action}, Payment ID: ${paymentId}`);
    
    if (action === 'view') {
      const paymentToView = payments.find(payment => payment.id === paymentId);
      setSelectedPayment(paymentToView);
    } else if (action === 'approve') {
      // In a real app, you would call an API to approve the payment
      setPayments(payments.map(payment => 
        payment.id === paymentId ? { ...payment, status: 'completed' } : payment
      ));
      setShowActions(null);
    } else if (action === 'cancel') {
      // In a real app, you would call an API to cancel the payment
      setPayments(payments.map(payment => 
        payment.id === paymentId ? { ...payment, status: 'failed' } : payment
      ));
      setShowActions(null);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters({
      ...filters,
      [name]: value
    });
  };

  const resetFilters = () => {
    setFilters({
      status: 'all',
      tier: 'all',
      dateRange: 'all'
    });
  };

  const filteredPayments = payments.filter(payment => {
    return (
      (filters.status === 'all' || payment.status === filters.status) &&
      (filters.tier === 'all' || payment.tier === filters.tier)
    );
  });

  return (
    <div className={styles.paymentsManagementContainer}>
      <div className={styles.sectionTitle}>
        <h2>Payments Management</h2>
      </div>
      
      <div className={styles.actionBar}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search payments..." 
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
          
          <button className={`${styles.actionButton} ${styles.primary}`}>
            <ArrowDownward /> Export
          </button>
        </div>
      </div>
      
      {showFilters && (
        <div className={styles.filtersContainer}>
          <div className={styles.filterGroup}>
            <label>Status:</label>
            <select 
              name="status" 
              value={filters.status}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All</option>
              <option value="completed">Completed</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>Tier:</label>
            <select 
              name="tier" 
              value={filters.tier}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All</option>
              <option value="A Student">A Student</option>
              <option value="B Student">B Student</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>Date Range:</label>
            <select 
              name="dateRange" 
              value={filters.dateRange}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
              <option value="year">This Year</option>
            </select>
          </div>
          
          <button 
            className={styles.resetButton}
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>
      )}
      
      <div className={styles.contentCard}>
        <div className={styles.paymentsTable}>
          <div className={styles.tableHeader}>
            <div className={styles.tableCell}>Payment ID</div>
            <div className={styles.tableCell}>User</div>
            <div className={styles.tableCell}>Amount</div>
            <div className={styles.tableCell}>Tier</div>
            <div className={styles.tableCell}>Status</div>
            <div className={styles.tableCell}>Payment Method</div>
            <div className={styles.tableCell}>Date</div>
            <div className={styles.tableCell}>Actions</div>
          </div>
          
          {loading ? (
            <div className={styles.loading}>Loading payments...</div>
          ) : filteredPayments.length === 0 ? (
            <div className={styles.noResults}>No payments found matching your filters.</div>
          ) : (
            <div className={styles.tableBody}>
              {filteredPayments.map(payment => (
                <div key={payment.id} className={styles.tableRow}>
                  <div className={styles.tableCell} data-label="Payment ID">{payment.id}</div>
                  <div className={styles.tableCell} data-label="User">{payment.user}</div>
                  <div className={styles.tableCell} data-label="Amount">{formatCurrency(payment.amount)}</div>
                  <div className={styles.tableCell} data-label="Tier">
                    <span className={`${styles.tierBadge} ${styles[payment.tier.replace(' ', '').toLowerCase()]}`}>
                      {payment.tier}
                    </span>
                  </div>
                  <div className={styles.tableCell} data-label="Status">
                    <span className={`${styles.statusBadge} ${styles[payment.status]}`}>
                      {payment.status === 'completed' && <CheckCircle fontSize="small" />}
                      {payment.status === 'pending' && <Visibility fontSize="small" />}
                      {payment.status === 'failed' && <Cancel fontSize="small" />}
                      {payment.status}
                    </span>
                  </div>
                  <div className={styles.tableCell} data-label="Payment Method">{payment.paymentMethod}</div>
                  <div className={styles.tableCell} data-label="Date">{formatDate(payment.date)}</div>
                  <div className={styles.tableCell} data-label="Actions">
                    <div className={styles.actionsCell}>
                      <button 
                        className={styles.actionMenuButton}
                        onClick={() => setShowActions(showActions === payment.id ? null : payment.id)}
                      >
                        <MoreVert />
                      </button>
                      
                      {showActions === payment.id && (
                        <div className={styles.actionMenu}>
                          <button onClick={() => handlePaymentAction('view', payment.id)}>
                            <Visibility fontSize="small" /> View Details
                          </button>
                          <button onClick={() => handlePaymentAction('receipt', payment.id)}>
                            <Receipt fontSize="small" /> Generate Receipt
                          </button>
                          {payment.status === 'pending' && (
                            <>
                              <button onClick={() => handlePaymentAction('approve', payment.id)}>
                                <CheckCircle fontSize="small" /> Approve
                              </button>
                              <button 
                                onClick={() => handlePaymentAction('cancel', payment.id)}
                                className={styles.cancelButton}
                              >
                                <Cancel fontSize="small" /> Cancel
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <div className={styles.pagination}>
        <button className={styles.pageButton} disabled>Previous</button>
        <span className={styles.pageInfo}>Page 1 of 1</span>
        <button className={styles.pageButton} disabled>Next</button>
      </div>
      
      {selectedPayment && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>Payment Details</h2>
              <button className={styles.closeButton} onClick={() => setSelectedPayment(null)}>×</button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.paymentDetails}>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Payment ID:</span>
                  <span className={styles.detailValue}>{selectedPayment.id}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>User:</span>
                  <span className={styles.detailValue}>{selectedPayment.user}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Amount:</span>
                  <span className={styles.detailValue}>{formatCurrency(selectedPayment.amount)}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Tier:</span>
                  <span className={styles.detailValue}>{selectedPayment.tier}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Status:</span>
                  <span className={`${styles.statusBadge} ${styles[selectedPayment.status]}`}>
                    {selectedPayment.status === 'completed' && <CheckCircle fontSize="small" />}
                    {selectedPayment.status === 'pending' && <Visibility fontSize="small" />}
                    {selectedPayment.status === 'failed' && <Cancel fontSize="small" />}
                    {selectedPayment.status}
                  </span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Payment Method:</span>
                  <span className={styles.detailValue}>{selectedPayment.paymentMethod}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Transaction ID:</span>
                  <span className={styles.detailValue}>{selectedPayment.transactionId}</span>
                </div>
                <div className={styles.detailRow}>
                  <span className={styles.detailLabel}>Date:</span>
                  <span className={styles.detailValue}>{formatDate(selectedPayment.date)}</span>
                </div>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.cancelButton} onClick={() => setSelectedPayment(null)}>
                Close
              </button>
              <button className={styles.receiptButton}>
                <Receipt fontSize="small" /> Generate Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentsManagement; 