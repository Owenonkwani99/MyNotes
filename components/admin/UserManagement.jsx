import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/admin/usermanagement.module.css';
import { 
  Search, 
  FilterList, 
  Edit, 
  Delete, 
  Add,
  CheckCircle,
  Cancel,
  MoreVert,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('All');
  const [filterTier, setFilterTier] = useState('All');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showActions, setShowActions] = useState(null);
  const [tiers, setTiers] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [userRes, tierRes] = await Promise.all([
          fetch('/api/admin/user'),
          fetch('/api/admin/tier')
        ]);
        const userData = await userRes.json();
        const tierData = await tierRes.json();
        if (userRes.ok && userData.users) {
          setUsers(userData.users);
          setFilteredUsers(userData.users);
        } else {
          setUsers([]);
          setFilteredUsers([]);
        }
        if (tierRes.ok && tierData.tiers) {
          setTiers(tierData.tiers);
        } else {
          setTiers([]);
        }
      } catch (error) {
        setUsers([]);
        setFilteredUsers([]);
        setTiers([]);
        console.error('Error fetching users/tiers:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    // Filter users based on search term and filters
    const filtered = users.filter(u => {
      const matchesSearch = 
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRole = filterRole === 'All' || u.role === filterRole;
      const matchesTier = filterTier === 'All' || u.tier_id === filterTier;
      return matchesSearch && matchesRole && matchesTier;
    });
    setFilteredUsers(filtered);
  }, [searchTerm, filterRole, filterTier, users]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  const resetFilters = () => {
    setSearchTerm('');
    setFilterRole('All');
    setFilterTier('All');
  };

  const handleUserAction = (action, userId) => {
    switch (action) {
      case 'edit':
        setSelectedUser(users.find(u => u.id === userId));
        break;
      // You can implement delete/activate/deactivate with API calls here if needed
      default:
        break;
    }
    setShowActions(null);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    });
  };

  // PATCH user role/tier
  const handleSaveUser = async (updatedUser) => {
    try {
      const res = await fetch(`/api/admin/user/${updatedUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: updatedUser.role, tier_id: updatedUser.tier_id })
      });
      if (res.ok) {
        // Optionally: setSelectedUser(null);
        window.location.reload();
      } else {
        alert('Failed to update user');
      }
    } catch (err) {
      alert('Error updating user');
    }
  };

  if (loading) {
    return <div className={styles.loading}>Loading users...</div>;
  }

  return (
    <div className={styles.userManagementContainer}>
      
      <div className={styles.actionBar}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={handleSearchChange}
            className={styles.searchInput}
          />
        </div>
        
        <div className={styles.filterSection}>
          <button 
            className={styles.filterButton} 
            onClick={toggleFilters}
          >
            <FilterList /> Filters
          </button>
          
          <a href="/admin/user/add" className={`${styles.actionButton} ${styles.primary}`}>
            <Add /> Add User
          </a>
        </div>
      </div>
      
      {showFilters && (
        <div className={styles.filtersContainer}>
          <div className={styles.filterGroup}>
            <label>Role:</label>
            <select 
              value={filterRole} 
              onChange={(e) => setFilterRole(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="All">All Roles</option>
              <option value="USER">User</option>
              <option value="SCHOLAR">Scholar</option>
              <option value="MODERATOR">Moderator</option>
              <option value="ADMIN">Admin</option>
              <option value="SUPER_ADMIN">Super Admin</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>Tier:</label>
            <select 
              value={filterTier} 
              onChange={(e) => setFilterTier(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="All">All Tiers</option>
              {tiers.map(tier => (
                <option key={tier.id} value={tier.id}>{tier.name}</option>
              ))}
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
        <div className={styles.usersTable}>
          <div className={styles.tableHeader}>
            <div className={styles.tableCell}>Username</div>
            <div className={styles.tableCell}>Email</div>
            <div className={styles.tableCell}>Role</div>
            <div className={styles.tableCell}>Tier</div>
            <div className={styles.tableCell}>Status</div>
            <div className={styles.tableCell}>Joined</div>
            <div className={styles.tableCell}>Actions</div>
          </div>
          
          {filteredUsers.length === 0 ? (
            <div className={styles.noResults}>
              No users found matching your criteria.
            </div>
          ) : (
            <div className={styles.tableBody}>
              {filteredUsers.map(user => (
                <div key={user.id} className={styles.tableRow}>
                  <div className={styles.tableCell} data-label="Username">{user.username}</div>
                  <div className={styles.tableCell} data-label="Email">{user.email}</div>
                  <div className={styles.tableCell} data-label="Role">
                    <span className={`${styles.roleBadge} ${styles[user.role.toLowerCase()]}`}>
                      {user.role}
                    </span>
                  </div>
                  <div className={styles.tableCell} data-label="Tier">
                    <span className={`${styles.tierBadge} ${styles[user.tier.replace(' ', '').toLowerCase()]}`}>
                      {user.tier}
                    </span>
                  </div>
                  <div className={styles.tableCell} data-label="Status">
                    <span className={`${styles.statusBadge} ${styles[user.status]}`}>
                      {user.status === 'active' ? <CheckCircle fontSize="small" /> : <Cancel fontSize="small" />}
                      {user.status}
                    </span>
                  </div>
                  <div className={styles.tableCell} data-label="Joined">{formatDate(user.createdAt)}</div>
                  <div className={styles.tableCell} data-label="Actions">
                    <div className={styles.actionsCell}>
                      <button 
                        className={styles.actionMenuButton}
                        onClick={() => setShowActions(showActions === user.id ? null : user.id)}
                      >
                        <MoreVert />
                      </button>
                      
                      {showActions === user.id && (
                        <div className={styles.actionMenu}>
                          <button onClick={() => handleUserAction('edit', user.id)}>
                            <Edit fontSize="small" /> Edit
                          </button>
                          {user.status === 'active' ? (
                            <button onClick={() => handleUserAction('deactivate', user.id)}>
                              <Cancel fontSize="small" /> Deactivate
                            </button>
                          ) : (
                            <button onClick={() => handleUserAction('activate', user.id)}>
                              <CheckCircle fontSize="small" /> Activate
                            </button>
                          )}
                          <button 
                            onClick={() => handleUserAction('delete', user.id)}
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
          )}
        </div>
      </div>
      
      <div className={styles.pagination}>
        <button className={styles.pageButton} disabled>Previous</button>
        <span className={styles.pageInfo}>Page 1 of 1</span>
        <button className={styles.pageButton} disabled>Next</button>
      </div>
      
      {selectedUser && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>Edit User</h2>
              <button className={styles.closeButton} onClick={() => setSelectedUser(null)}>×</button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.formGroup}>
                <label>Username</label>
                <input type="text" value={selectedUser.username} disabled />
              </div>
              <div className={styles.formGroup}>
                <label>Email</label>
                <input type="email" value={selectedUser.email} disabled />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>Role</label>
                  <select
                    value={selectedUser.role}
                    onChange={e => setSelectedUser({ ...selectedUser, role: e.target.value })}
                  >
                    <option value="USER">User</option>
                    <option value="SCHOLAR">Scholar</option>
                    <option value="MODERATOR">Moderator</option>
                    <option value="ADMIN">Admin</option>
                    <option value="SUPER_ADMIN">Super Admin</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Tier</label>
                  <select
                    value={selectedUser.tier_id || ''}
                    onChange={e => setSelectedUser({ ...selectedUser, tier_id: e.target.value })}
                  >
                    <option value="">Select Tier</option>
                    {tiers.map(tier => (
                      <option key={tier.id} value={tier.id}>{tier.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              {/* Status editing can be added here if needed */}
            </div>
            <div className={styles.modalFooter}>
              <button 
                className={styles.cancelButton} 
                onClick={() => setSelectedUser(null)}
              >
                Cancel
              </button>
              <button className={styles.saveButton} onClick={() => handleSaveUser(selectedUser)}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement; 