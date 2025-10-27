import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/admin/subscriptionManagement.module.css';
import { 
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer, 
  TableHead, TableRow, TablePagination, Button, TextField, Dialog, 
  DialogActions, DialogContent, DialogContentText, DialogTitle,
  FormControl, InputLabel, Select, MenuItem, Grid, CircularProgress,
  Snackbar, Alert
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';

const SubscriptionManagement = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [currentSubscription, setCurrentSubscription] = useState(null);
  const [users, setUsers] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });
  
  const [newSubscription, setNewSubscription] = useState({
    userId: '',
    tierName: '',
    autoRenew: true,
    billingCycle: 'monthly',
    isActive: true
  });
  
  // Fetch all subscriptions
  const fetchSubscriptions = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/subscriptions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch subscriptions');
      }
      
      const data = await response.json();
      setSubscriptions(data.subscriptions);
    } catch (error) {
      console.error('Error fetching subscriptions:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load subscriptions',
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };
  
  // Fetch users for dropdown
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/admin/user', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }
      
      const data = await response.json();
      setUsers(data.users);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };
  
  // Fetch tiers for dropdown
  const fetchTiers = async () => {
    try {
      const response = await fetch('/api/admin/tiers', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch tiers');
      }
      
      const data = await response.json();
      setTiers(data.tiers);
    } catch (error) {
      console.error('Error fetching tiers:', error);
    }
  };
  
  useEffect(() => {
    fetchSubscriptions();
    fetchUsers();
    fetchTiers();
  }, []);
  
  // Handle page change
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  
  // Handle rows per page change
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  
  // Filter subscriptions based on search and status
  const filteredSubscriptions = subscriptions.filter(subscription => {
    const matchesSearch = 
      subscription.user?.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subscription.user?.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subscription.tierName?.toLowerCase().includes(searchQuery.toLowerCase());
      
    if (filterStatus === 'all') {
      return matchesSearch;
    } else if (filterStatus === 'active') {
      return matchesSearch && subscription.isActive;
    } else if (filterStatus === 'inactive') {
      return matchesSearch && !subscription.isActive;
    } else if (filterStatus === 'autoRenew') {
      return matchesSearch && subscription.autoRenew;
    }
    
    return matchesSearch;
  });
  
  // Handle add new subscription
  const handleAddSubscription = async () => {
    try {
      const response = await fetch('/api/admin/subscriptions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(newSubscription)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to add subscription');
      }
      
      setOpenAddDialog(false);
      setNewSubscription({
        userId: '',
        tierName: '',
        autoRenew: true,
        billingCycle: 'monthly',
        isActive: true
      });
      
      setSnackbar({
        open: true,
        message: 'Subscription added successfully',
        severity: 'success'
      });
      
      fetchSubscriptions();
    } catch (error) {
      console.error('Error adding subscription:', error);
      setSnackbar({
        open: true,
        message: error.message,
        severity: 'error'
      });
    }
  };
  
  // Handle edit subscription
  const handleEditSubscription = async () => {
    try {
      const response = await fetch(`/api/admin/subscriptions/${currentSubscription.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(currentSubscription)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to update subscription');
      }
      
      setOpenEditDialog(false);
      setSnackbar({
        open: true,
        message: 'Subscription updated successfully',
        severity: 'success'
      });
      
      fetchSubscriptions();
    } catch (error) {
      console.error('Error updating subscription:', error);
      setSnackbar({
        open: true,
        message: error.message,
        severity: 'error'
      });
    }
  };
  
  // Handle delete subscription
  const handleDeleteSubscription = async () => {
    try {
      const response = await fetch(`/api/admin/subscriptions/${currentSubscription.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to delete subscription');
      }
      
      setOpenDeleteDialog(false);
      setSnackbar({
        open: true,
        message: 'Subscription deleted successfully',
        severity: 'success'
      });
      
      fetchSubscriptions();
    } catch (error) {
      console.error('Error deleting subscription:', error);
      setSnackbar({
        open: true,
        message: error.message,
        severity: 'error'
      });
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  return (
    <div className={styles.container}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5" component="h1">
          Subscription Management
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          startIcon={<AddIcon />}
          onClick={() => setOpenAddDialog(true)}
        >
          Add Subscription
        </Button>
      </Box>
      
      {/* Search and Filter */}
      <Box sx={{ display: 'flex', mb: 3, gap: 2 }}>
        <TextField
          label="Search"
          variant="outlined"
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'action.active', mr: 1 }} />,
          }}
          sx={{ flexGrow: 1 }}
        />
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            label="Status"
          >
            <MenuItem value="all">All</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
            <MenuItem value="autoRenew">Auto-renew</MenuItem>
          </Select>
        </FormControl>
      </Box>
      
      {/* Subscriptions Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>User</TableCell>
              <TableCell>Tier</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Start Date</TableCell>
              <TableCell>End Date</TableCell>
              <TableCell>Auto Renew</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  <CircularProgress size={30} />
                </TableCell>
              </TableRow>
            ) : filteredSubscriptions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} align="center">
                  No subscriptions found
                </TableCell>
              </TableRow>
            ) : (
              filteredSubscriptions
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((subscription) => (
                  <TableRow key={subscription.id}>
                    <TableCell>
                      {subscription.user?.username || 'Unknown'}<br />
                      <Typography variant="caption" color="textSecondary">
                        {subscription.user?.email}
                      </Typography>
                    </TableCell>
                    <TableCell>{subscription.tierName}</TableCell>
                    <TableCell>
                      <span className={subscription.isActive ? styles.activeStatus : styles.inactiveStatus}>
                        {subscription.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(subscription.startDate)}</TableCell>
                    <TableCell>{formatDate(subscription.endDate)}</TableCell>
                    <TableCell>{subscription.autoRenew ? 'Yes' : 'No'}</TableCell>
                    <TableCell align="right">
                      <Button 
                        size="small" 
                        onClick={() => {
                          setCurrentSubscription(subscription);
                          setOpenEditDialog(true);
                        }}
                        startIcon={<EditIcon />}
                      >
                        Edit
                      </Button>
                      <Button 
                        size="small" 
                        color="error"
                        onClick={() => {
                          setCurrentSubscription(subscription);
                          setOpenDeleteDialog(true);
                        }}
                        startIcon={<DeleteIcon />}
                      >
                        Delete
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={filteredSubscriptions.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </TableContainer>
      
      {/* Add Subscription Dialog */}
      <Dialog open={openAddDialog} onClose={() => setOpenAddDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Add New Subscription</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ mb: 2 }}>
            Create a new subscription for a user. This will automatically update the user&apos;s tier.
          </DialogContentText>
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>User</InputLabel>
                <Select
                  value={newSubscription.userId}
                  onChange={(e) => setNewSubscription(prev => ({ ...prev, userId: e.target.value }))}
                  label="User"
                >
                  {users.map((user) => (
                    <MenuItem key={user.id} value={user.id}>
                      {user.username} ({user.email})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={6}>
              <FormControl fullWidth>
                <InputLabel>Tier</InputLabel>
                <Select
                  value={newSubscription.tierName}
                  onChange={(e) => setNewSubscription(prev => ({ ...prev, tierName: e.target.value }))}
                  label="Tier"
                >
                  {tiers.map((tier) => (
                    <MenuItem key={tier.id} value={tier.name}>
                      {tier.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Billing Cycle</InputLabel>
                <Select
                  value={newSubscription.billingCycle}
                  onChange={(e) => setNewSubscription(prev => ({ ...prev, billingCycle: e.target.value }))}
                  label="Billing Cycle"
                >
                  <MenuItem value="monthly">Monthly</MenuItem>
                  <MenuItem value="semester">Semester (4 months)</MenuItem>
                  <MenuItem value="yearly">Yearly</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={newSubscription.isActive}
                  onChange={(e) => setNewSubscription(prev => ({ ...prev, isActive: e.target.value }))}
                  label="Status"
                >
                  <MenuItem value={true}>Active</MenuItem>
                  <MenuItem value={false}>Inactive</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={4}>
              <FormControl fullWidth>
                <InputLabel>Auto Renew</InputLabel>
                <Select
                  value={newSubscription.autoRenew}
                  onChange={(e) => setNewSubscription(prev => ({ ...prev, autoRenew: e.target.value }))}
                  label="Auto Renew"
                >
                  <MenuItem value={true}>Yes</MenuItem>
                  <MenuItem value={false}>No</MenuItem>
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenAddDialog(false)}>Cancel</Button>
          <Button onClick={handleAddSubscription} variant="contained" color="primary">
            Add Subscription
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Edit Subscription Dialog */}
      <Dialog open={openEditDialog} onClose={() => setOpenEditDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Edit Subscription</DialogTitle>
        <DialogContent>
          {currentSubscription && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <Typography variant="subtitle1">
                  User: {currentSubscription.user?.username} ({currentSubscription.user?.email})
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Tier</InputLabel>
                  <Select
                    value={currentSubscription.tierName}
                    onChange={(e) => setCurrentSubscription(prev => ({ ...prev, tierName: e.target.value }))}
                    label="Tier"
                  >
                    {tiers.map((tier) => (
                      <MenuItem key={tier.id} value={tier.name}>
                        {tier.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Billing Cycle</InputLabel>
                  <Select
                    value={currentSubscription.billingCycle}
                    onChange={(e) => setCurrentSubscription(prev => ({ ...prev, billingCycle: e.target.value }))}
                    label="Billing Cycle"
                  >
                    <MenuItem value="monthly">Monthly</MenuItem>
                    <MenuItem value="semester">Semester (4 months)</MenuItem>
                    <MenuItem value="yearly">Yearly</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={currentSubscription.isActive}
                    onChange={(e) => setCurrentSubscription(prev => ({ ...prev, isActive: e.target.value }))}
                    label="Status"
                  >
                    <MenuItem value={true}>Active</MenuItem>
                    <MenuItem value={false}>Inactive</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth>
                  <InputLabel>Auto Renew</InputLabel>
                  <Select
                    value={currentSubscription.autoRenew}
                    onChange={(e) => setCurrentSubscription(prev => ({ ...prev, autoRenew: e.target.value }))}
                    label="Auto Renew"
                  >
                    <MenuItem value={true}>Yes</MenuItem>
                    <MenuItem value={false}>No</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenEditDialog(false)}>Cancel</Button>
          <Button onClick={handleEditSubscription} variant="contained" color="primary">
            Update Subscription
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Delete Subscription</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete this subscription? 
            This will not change the user&apos;s current tier. You may need to manually update the user&apos;s tier after deletion.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>Cancel</Button>
          <Button onClick={handleDeleteSubscription} variant="contained" color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
      
      {/* Snackbar for notifications */}
      <Snackbar 
        open={snackbar.open} 
        autoHideDuration={6000} 
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert 
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))} 
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default SubscriptionManagement;
