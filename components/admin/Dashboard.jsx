import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/admin/dashboard.module.css';
import { 
  PeopleOutlined, 
  DescriptionOutlined, 
  MonetizationOnOutlined, 
  TrendingUpOutlined,
  ChatOutlined,
  PersonAddOutlined,
  NoteAddOutlined,
  PaymentOutlined,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';
import Link from 'next/link';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalNotes: 0,
    totalRevenue: 0,
    activeSubscriptions: 0,
    totalChats: 0,
    newUsersToday: 0,
    newNotesToday: 0,
    paymentsToday: 0
  });

  const [recentUsers, setRecentUsers] = useState([]);
  const [recentPayments, setRecentPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real implementation, fetch data from your API
    const fetchData = async () => {
      try {
        // Mock data for demonstration
        setStats({
          totalUsers: 1250,
          totalNotes: 3456,
          totalRevenue: 45600,
          activeSubscriptions: 890,
          totalChats: 5678,
          newUsersToday: 12,
          newNotesToday: 34,
          paymentsToday: 8
        });

        setRecentUsers([
          { id: '1', username: 'johndoe', email: 'john@example.com', tier: 'A Student', createdAt: '2023-06-15T10:30:00Z' },
          { id: '2', username: 'janedoe', email: 'jane@example.com', tier: 'B Student', createdAt: '2023-06-14T14:20:00Z' },
          { id: '3', username: 'bobsmith', email: 'bob@example.com', tier: 'Free', createdAt: '2023-06-14T09:15:00Z' },
          { id: '4', username: 'alicejones', email: 'alice@example.com', tier: 'A Student', createdAt: '2023-06-13T16:45:00Z' },
          { id: '5', username: 'mikebrown', email: 'mike@example.com', tier: 'B Student', createdAt: '2023-06-13T11:10:00Z' }
        ]);

        setRecentPayments([
          { id: '1', user: 'johndoe', amount: 165, status: 'completed', method: 'mpesa', date: '2023-06-15T11:30:00Z' },
          { id: '2', user: 'janedoe', amount: 135, status: 'completed', method: 'mpesa', date: '2023-06-14T15:20:00Z' },
          { id: '3', user: 'alicejones', amount: 450, status: 'completed', method: 'mpesa', date: '2023-06-14T10:15:00Z' },
          { id: '4', user: 'mikebrown', amount: 135, status: 'pending', method: 'mpesa', date: '2023-06-13T17:45:00Z' },
          { id: '5', user: 'sarahlee', amount: 165, status: 'failed', method: 'mpesa', date: '2023-06-13T12:10:00Z' }
        ]);

        setLoading(false);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        setLoading(false);
      }
    };

    fetchData();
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
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (loading) {
    return <div className={styles.loading}>Loading dashboard data...</div>;
  }

  return (
    <div className={styles.dashboardContainer}>
      {/* Stats Overview */}
      <div className={styles.sectionTitle}>
        <h2>Statistics Overview</h2>
      </div>
      
      <div className={styles.statsGrid}>
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <PeopleOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Total Users</h3>
            <p className={styles.statValue}>{stats.totalUsers.toLocaleString()}</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <DescriptionOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Total Notes</h3>
            <p className={styles.statValue}>{stats.totalNotes.toLocaleString()}</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <MonetizationOnOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Total Revenue</h3>
            <p className={styles.statValue}>{formatCurrency(stats.totalRevenue)}</p>
          </div>
        </div>
        
        <div className={styles.statCard}>
          <div className={styles.statIcon}>
            <TrendingUpOutlined />
          </div>
          <div className={styles.statInfo}>
            <h3>Active Subscriptions</h3>
            <p className={styles.statValue}>{stats.activeSubscriptions.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Today's Activity */}
      <div className={styles.sectionTitle}>
        <h2>Today's Activity</h2>
      </div>
      
      <div className={styles.activityGrid}>
        <div className={styles.activityCard}>
          <div className={styles.activityIcon}>
            <PersonAddOutlined />
          </div>
          <div className={styles.activityInfo}>
            <h3>New Users</h3>
            <p className={styles.activityValue}>{stats.newUsersToday}</p>
          </div>
        </div>
        
        <div className={styles.activityCard}>
          <div className={styles.activityIcon}>
            <NoteAddOutlined />
          </div>
          <div className={styles.activityInfo}>
            <h3>New Notes</h3>
            <p className={styles.activityValue}>{stats.newNotesToday}</p>
          </div>
        </div>
        
        <div className={styles.activityCard}>
          <div className={styles.activityIcon}>
            <PaymentOutlined />
          </div>
          <div className={styles.activityInfo}>
            <h3>Payments</h3>
            <p className={styles.activityValue}>{stats.paymentsToday}</p>
          </div>
        </div>
        
        <div className={styles.activityCard}>
          <div className={styles.activityIcon}>
            <ChatOutlined />
          </div>
          <div className={styles.activityInfo}>
            <h3>Total Chats</h3>
            <p className={styles.activityValue}>{stats.totalChats.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Recent Data */}
      <div className={styles.recentDataGrid}>
        {/* Recent Users */}
        <div className={styles.recentCard}>
          <div className={styles.recentHeader}>
            <h2>Recent Users</h2>
            <Link href="/admin/users" className={styles.viewAllLink}>
              <span>View All</span>
              <ArrowForwardIcon fontSize="small" />
            </Link>
          </div>
          <div className={styles.recentTable}>
            <div className={styles.tableHeader}>
              <div className={styles.tableCell}>Username</div>
              <div className={styles.tableCell}>Email</div>
              <div className={styles.tableCell}>Tier</div>
              <div className={styles.tableCell}>Joined</div>
            </div>
            <div className={styles.tableBody}>
              {recentUsers.map(user => (
                <div key={user.id} className={styles.tableRow}>
                  <div className={styles.tableCell}>{user.username}</div>
                  <div className={styles.tableCell}>{user.email}</div>
                  <div className={styles.tableCell}>
                    <span className={`${styles.tierBadge} ${styles[user.tier.replace(' ', '').toLowerCase()]}`}>
                      {user.tier}
                    </span>
                  </div>
                  <div className={styles.tableCell}>{formatDate(user.createdAt)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Payments */}
        <div className={styles.recentCard}>
          <div className={styles.recentHeader}>
            <h2>Recent Payments</h2>
            <Link href="/admin/payments" className={styles.viewAllLink}>
              <span>View All</span>
              <ArrowForwardIcon fontSize="small" />
            </Link>
          </div>
          <div className={styles.recentTable}>
            <div className={styles.tableHeader}>
              <div className={styles.tableCell}>User</div>
              <div className={styles.tableCell}>Amount</div>
              <div className={styles.tableCell}>Status</div>
              <div className={styles.tableCell}>Date</div>
            </div>
            <div className={styles.tableBody}>
              {recentPayments.map(payment => (
                <div key={payment.id} className={styles.tableRow}>
                  <div className={styles.tableCell}>{payment.user}</div>
                  <div className={styles.tableCell}>{formatCurrency(payment.amount)}</div>
                  <div className={styles.tableCell}>
                    <span className={`${styles.statusBadge} ${styles[payment.status]}`}>
                      {payment.status}
                    </span>
                  </div>
                  <div className={styles.tableCell}>{formatDate(payment.date)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className={styles.sectionTitle}>
        <h2>Quick Actions</h2>
      </div>
      
      <div className={styles.actionButtons}>
        <Link href="/admin/users/add" className={styles.actionButton}>
          Add New User
        </Link>
        <Link href="/admin/tiers/manage" className={styles.actionButton}>
          Manage Tiers
        </Link>
        <Link href="/admin/notes/review" className={styles.actionButton}>
          Review Notes
        </Link>
        <Link href="/admin/settings" className={`${styles.actionButton} ${styles.primary}`}>
          System Settings
        </Link>
      </div>
    </div>
  );
};

export default Dashboard; 