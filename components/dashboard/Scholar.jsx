import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import styles from '../../assets/styles/dashboard/scholar.module.css';
import { useAuth } from '../../context/AuthContext';
import { useRouter } from 'next/navigation';
import UploadNotesModal from './UploadNotesModal';
import OnboardingFlow from './OnboardingFlow';
import { format } from 'date-fns';
// Removed getAuthorizationHeaders import (no longer needed)

// MUI Icons
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import SchoolIcon from '@mui/icons-material/School';
import BarChartIcon from '@mui/icons-material/BarChart';
import PaidIcon from '@mui/icons-material/Paid';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

const Scholar = ({ userTier }) => {
  const { user, loading, refreshUser } = useAuth();
  const router = useRouter();
  // State variables
  const [expandedFaq, setExpandedFaq] = useState(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [scholarStats, setScholarStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [lastFetchTime, setLastFetchTime] = useState(null);  const [uploadedNotes, setUploadedNotes] = useState([]);
  const [loadingNotes, setLoadingNotes] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);

  // Safe redirect for unauthenticated users
  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth/login');
    }
  }, [user, loading, router]);
  // Add this check at the beginning of the component
  useEffect(() => {
    if (userTier === 'Student' && !user?.isScholar) {
      // Just set error message instead of redirecting
      setError("Scholar dashboard is only available for Scholar program members");
    }
  }, [userTier, user]);

  // Fetch scholar data when component mounts
  useEffect(() => {
    if (user) {
      setShowOnboarding(!user.isScholar);
      if (user.isScholar) {
        // Only fetch if data is older than 5 minutes or doesn't exist
        const shouldFetch = !lastFetchTime || !scholarStats || (Date.now() - lastFetchTime > 5 * 60 * 1000);
        if (shouldFetch) {
          fetchScholarData();
          fetchUploadedNotes();
        }
      }
    }
  }, [user, lastFetchTime]);// Fetch uploaded notes
  const fetchUploadedNotes = async () => {
    setLoadingNotes(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      // Fetch notes that belong to the current user only
  // Removed getAuthorizationHeaders usage (no longer needed)
      const response = await fetch('/api/notes?onlyMine=true', {
        headers
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch uploaded notes');
      }
        const data = await response.json();
      console.log('Fetched notes with bookmarks:', data.notes);
      setUploadedNotes(data.notes || []);
    } catch (error) {
      console.error('Error fetching uploaded notes:', error);
      setError(error.message || 'Failed to load uploaded notes. Please try again.');
    } finally {
      setLoadingNotes(false);
    }
  };

  // Fetch scholar statistics and activity data - optimized version
  const fetchScholarData = async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }
      
      // Fetch both resources in parallel
      const [statsResponse, activityResponse] = await Promise.all([
        fetch('/api/scholar/stats', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }),
        fetch('/api/scholar/activity', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        })
      ]);
      
      // Handle stats response
      if (!statsResponse.ok) {
        const errorData = await statsResponse.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch scholar statistics');
      }
      
      const statsData = await statsResponse.json();
      setScholarStats(statsData);
      
      // Handle activity response
      if (!activityResponse.ok) {
        const errorData = await activityResponse.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to fetch recent activity');
      }
      
      const activityData = await activityResponse.json();
      
      // Format dates for activity data
      const formattedActivity = activityData.activities.map(activity => ({
        ...activity,
        formattedDate: format(new Date(activity.createdAt), 'yyyy-MM-dd')
      }));
      
      setRecentActivity(formattedActivity);
      setLastFetchTime(Date.now());
    } catch (error) {
      console.error('Error fetching scholar data:', error);
      setError(error.message || 'Failed to load scholar data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle joining the Scholar program
  const handleScholarJoin = async () => {
    try {
      const response = await fetch('/api/scholar/join', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        }
      });

      if (!response.ok) {
        throw new Error('Failed to join Scholar program');
      }

      const data = await response.json();
      
      // Update user data in auth context
      await refreshUser();
      
      setShowOnboarding(false);
      fetchScholarData();
    } catch (error) {
      console.error('Error joining scholar program:', error);
      setError('Failed to join Scholar program. Please try again.');
    }
  };

  // Handle requesting payment
  const handleRequestPayment = async () => {
    if (!phoneNumber || phoneNumber.trim().length < 10) {
      setError('Please enter a valid phone number');
      return;
    }
    
    try {
      const response = await fetch('/api/scholar/request-payment', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ phoneNumber })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to request payment');
      }
      
      const data = await response.json();
      
      // Show success message and close modal
      alert('Payment request submitted successfully. You will receive your payment via M-Pesa shortly.');
      setShowPaymentModal(false);
      
      // Refresh data to show updated pending payment
      fetchScholarData();
    } catch (error) {
      console.error('Error requesting payment:', error);
      setError(error.message || 'Failed to request payment. Please try again.');
    }
  };
  // Upload success handler
  const handleUploadSuccess = (uploadedNote) => {
    // Refresh scholar data to include the new upload
    fetchScholarData();
    fetchUploadedNotes();
    setShowUploadModal(false);
  };
  // Handle initiating note deletion
  const handleDeleteInitiate = (note) => {
    setNoteToDelete(note);
    setShowDeleteConfirmation(true);
  };

  // Handle confirmed note deletion
  const handleDeleteConfirm = async () => {
    if (!noteToDelete) return;
    
    try {
  // Removed getAuthorizationHeaders usage (no longer needed)
      const response = await fetch(`/api/notes/${noteToDelete.id}`, {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to delete note');
      }
      
      // Refresh data
      fetchScholarData();
      fetchUploadedNotes();
      
      // Reset state
      setShowDeleteConfirmation(false);
      setNoteToDelete(null);
      
    } catch (error) {
      console.error('Error deleting note:', error);
      setError(error.message || 'Failed to delete note. Please try again.');
      
      // Reset state even if there's an error
      setShowDeleteConfirmation(false);
      setNoteToDelete(null);
    }
  };

  // Close delete confirmation modal
  const handleDeleteCancel = () => {
    setShowDeleteConfirmation(false);
    setNoteToDelete(null);
  };

  if (loading) {
    return (
      <section className={styles.scholarDashboard}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Loading dashboard...</p>
        </div>
      </section>
    );
  }

  if (!user) {
    // Return null or minimal content while redirect happens
    return null;
  }

  if (showOnboarding) {
    return <OnboardingFlow onComplete={handleScholarJoin} />;
  }

  // Fixed FAQs - these don't need to be fetched
  const scholarFaqs = [
    {
      question: "How are my royalties calculated?",
      answer: "You earn Kes. 15 when an A Student downloads your notes, Kes. 10 when a B Student downloads them. For bookmarks, you earn Kes. 10 from A Students and Kes. 5 from B Students."
    },
    {
      question: "When will I get paid?",
      answer: "Payments are processed monthly, provided you've reached the minimum payout threshold of Kes. 500. Payments are made via M-Pesa to your registered phone number."
    },
    {
      question: "How can I increase my earnings?",
      answer: "Upload high-quality, comprehensive notes for popular courses. Complete notes with diagrams, examples, and clear explanations tend to get more downloads and bookmarks."
    },
    {
      question: "Are there any content guidelines?",
      answer: "Yes. All content must be original or properly cited. We don't allow copyrighted material, exam answers, or plagiarized content. Notes should be well-organized, legible, and free of inappropriate content."
    }
  ];

  const handleFaqClick = (index) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <section className={styles.scholarDashboard}>      
    <div className={styles.scholarHeader}>
        <div className={styles.headerLeft}>
          <MonetizationOnIcon className={styles.scholarIcon} />
          <h2>Scholar Dashboard</h2>
        </div>
        <div className={styles.headerActions}>
          
          <button 
            className={styles.refreshButton} 
            onClick={fetchScholarData}
            disabled={isLoading}
            title="Refresh data"
          >
            <RefreshIcon className={isLoading ? styles.spinning : ''} />
          </button>
          <Link href="/dashboard/earnings" className={styles.earningsButton}>
            <BarChartIcon />
            <span>View Analytics</span>
          </Link>
        </div>
      </div>
      
      {error && (
        <div className={styles.errorMessage}>
          <ErrorOutlineIcon />
          <p>{error}</p>
          <button onClick={() => setError(null)}>Dismiss</button>
        </div>
      )}
      
      {/* Stats section with skeleton loading */}
      <div className={styles.statsOverview}>
        {isLoading && !scholarStats ? (
          // Show skeleton loaders
          Array(5).fill(0).map((_, i) => (
            <div key={i} className={`${styles.statCard} ${styles.skeleton}`}>
              <div className={styles.skeletonTitle}></div>
              <div className={styles.skeletonValue}></div>
            </div>
          ))
        ) : scholarStats ? (
          <>
            <div className={styles.statCard}>
              <h3>Total Earnings</h3>
              <div className={styles.statValueRow}>
                <PaidIcon className={styles.statIcon} />
                <p className={styles.statValue}>Kes. {scholarStats.totalEarnings}</p>
              </div>
            </div>
            <div className={styles.statCard}>
              <h3>Pending Payment</h3>
              <div className={styles.statValueRow}>
                <MonetizationOnIcon className={styles.statIcon} />
                <p className={styles.statValue}>Kes. {scholarStats.pendingPayment}</p>
              </div>
                {scholarStats.pendingPayment >= 500 && (
                  <button 
                    className={styles.withdrawButton}
                    onClick={() => setShowPaymentModal(true)}
                  >
                    Request Payment
                  </button>
                )}
                {scholarStats.pendingPayment < 500 && (
                  <p className={styles.minThreshold}>
                    Min. threshold: Kes. 500
                  </p>
                )}
            </div>
            <div className={styles.statCard}>
              <h3>Documents Uploaded</h3>
              <div className={styles.statValueRow}>
                <DescriptionIcon className={styles.statIcon} />
                <p className={styles.statValue}>{scholarStats.documentsUploaded}</p>
              </div>
            </div>
            <div className={styles.statCard}>
              <h3>Total Downloads</h3>
              <div className={styles.statValueRow}>
                <DownloadIcon className={styles.statIcon} />
                <p className={styles.statValue}>{scholarStats.totalDownloads}</p>
              </div>
            </div>
            <div className={styles.statCard}>
              <h3>Total Bookmarks</h3>
              <div className={styles.statValueRow}>
                <BookmarkIcon className={styles.statIcon} />
                <p className={styles.statValue}>{scholarStats.totalBookmarks}</p>
              </div>
            </div>
          </>
        ) : (
          <p>No statistics available</p>
        )}
      </div>

      <div className={styles.activitySection}>
        <div className={styles.sectionHeader}>
          <BarChartIcon className={styles.sectionIcon} />
          <h3>Recent Activity</h3>
        </div>
        
        {isLoading && !recentActivity.length ? (
          <div className={styles.skeletonTable}>
            <div className={styles.skeletonTableHeader}></div>
            {Array(5).fill(0).map((_, i) => (
              <div key={i} className={styles.skeletonTableRow}></div>
            ))}
          </div>
        ) : recentActivity.length > 0 ? (
          <div className={styles.activityTable}>
            <div className={styles.tableHeader}>
              <div className={styles.activityType}>
                  <h4>Activity</h4>
              </div>
              <div className={styles.documentName}>
                  <h4>Document</h4>
              </div>
              <div className={styles.userTier}>
                  <h4>User Tier</h4>
              </div>
              <div className={styles.royaltyAmount}>
                  <h4>Royalty</h4>
              </div>
              <div className={styles.activityDate}>
                  <h4>Date</h4>
              </div>
            </div>
            {recentActivity.map((activity, index) => (
              <div key={index} className={styles.tableRow}>
                <div className={styles.activityType}>
                  {activity.type === 'download' ? <DownloadIcon className={styles.activityIcon} /> : <BookmarkIcon className={styles.activityIcon} />}
                  {activity.type === 'download' ? 'Download' : 'Bookmark'}
                </div>
                <div className={styles.documentName}>{activity.note.title}</div>
                <div className={styles.userTier}>{activity.user.userTier}</div>
                <div className={styles.royaltyAmount}>Kes. {activity.royaltyAmount}</div>
                <div className={styles.activityDate}>{activity.formattedDate}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className={styles.noActivity}>
            <p>No activity recorded yet. When users download or bookmark your notes, it will show up here.</p>          </div>
        )}
      </div>      

      <div className={styles.uploadSection}>
        <div className={styles.sectionHeader}>
          <FileUploadIcon className={styles.sectionIcon} />
          <h3>Upload More Notes</h3>
        </div>
        <p>Increase your earnings by uploading more high-quality notes!</p>
        <button onClick={() => setShowUploadModal(true)} className={styles.uploadButton}>
          Upload New Document
        </button>
        <div className={styles.uploadTips}>
          <p>
            <strong>Pro Tip:</strong> Complete all metadata fields (title, course code, description) 
            to make your notes more discoverable and increase your earnings potential.
          </p>
        </div>
      </div>

      <div className={styles.notesSection}>
        <div className={styles.sectionHeader}>
          <DescriptionIcon className={styles.sectionIcon} />
          <h3>Your Uploaded Notes</h3>
          <button 
            className={styles.refreshButton} 
            onClick={fetchUploadedNotes}
            disabled={loadingNotes}
            title="Refresh notes"
          >
            <RefreshIcon className={loadingNotes ? styles.spinning : ''} />
          </button>
        </div>
        
        {loadingNotes ? (
          <div className={styles.skeletonTable}>
            <div className={styles.skeletonTableHeader}></div>
            {Array(3).fill(0).map((_, i) => (
              <div key={i} className={styles.skeletonTableRow}></div>
            ))}
          </div>
        ) : uploadedNotes.length > 0 ? (
          <div className={styles.notesTable}>
            <div className={styles.tableHeader}>
              <div className={styles.noteTitle}>
                <h4>Note Title</h4>
              </div>
              <div className={styles.courseCode}>
                <h4>Course Code</h4>
              </div>
              <div className={styles.statsColumn}>
                <h4>Downloads</h4>
              </div>
              <div className={styles.statsColumn}>
                <h4>Bookmarks</h4>
              </div>
              <div className={styles.noteActions}>
                <h4>Actions</h4>
              </div>
            </div>
            {uploadedNotes.map((note) => (
              <div key={note.id} className={styles.tableRow}>
                <div className={styles.noteTitle} title={note.title}>
                  {note.title}
                </div>
                <div className={styles.courseCode}>
                  {note.courseCode}
                </div>
                <div className={styles.statsColumn}>
                  <div className={styles.statWithIcon}>
                    <DownloadIcon className={styles.statIcon} />
                    <span>{note.downloads || 0}</span>
                  </div>                </div>                <div className={styles.statsColumn}>
                  <div className={styles.statWithIcon}>
                    <BookmarkIcon className={styles.statIcon} />
                    <span>{note.bookmarks?.length || 0}</span>
                  </div>
                </div>                <div className={styles.noteActions}>
                  <button 
                    onClick={() => {
                      console.log(`Opening note ${note.id} in new tab`);
                      window.open(`/notes/${note.id}`, '_blank');
                    }}
                    className={styles.viewButton}
                    title="View Note"
                  >
                    View
                  </button>                  <button 
                    onClick={() => handleDeleteInitiate(note)} 
                    className={styles.deleteButton}
                    title="Delete Note"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>        
          ) : (
          <div className={styles.noNotes}>
            <div className={styles.noContentMessage}>
              <DescriptionIcon className={styles.noContentIcon} />
              <p>You haven't uploaded any notes yet.</p>
              <button 
                onClick={() => setShowUploadModal(true)} 
                className={styles.actionButton}
              >
                Upload Your First Note
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={styles.faqSection}>
        <div className={styles.sectionHeader}>
          <HelpOutlineIcon className={styles.sectionIcon} />
          <h3>Frequently Asked Questions</h3>
        </div>
        <div className={styles.faqList}>
          {scholarFaqs.map((faq, index) => (
            <div 
              key={index} 
              className={`${styles.faqItem} ${expandedFaq === index ? styles.expanded : ''}`}
              onClick={() => handleFaqClick(index)}
            >
              <h4>{faq.question}</h4>
              <div className={styles.faqAnswer}>
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      {showPaymentModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h3>Request Payment</h3>
            <p>Enter your M-Pesa phone number to receive your payment of Kes. {scholarStats?.pendingPayment || 0}.</p>
            
            <input 
              type="tel" 
              className={styles.phoneInput}
              placeholder="e.g., 07XX XXX XXX"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
            
            <div className={styles.modalButtons}>
              <button 
                className={styles.cancelButton}
                onClick={() => setShowPaymentModal(false)}
              >
                Cancel
              </button>
              <button 
                className={styles.confirmButton}
                onClick={handleRequestPayment}
              >
                Request Payment
              </button>
            </div>
          </div>
        </div>
      )}      {/* Upload Modal */}
      {showUploadModal && (
        <UploadNotesModal 
          onClose={() => setShowUploadModal(false)} 
          onSuccess={handleUploadSuccess}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirmation && noteToDelete && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modalContent} ${styles.deleteModal}`}>
            <h3>Delete Note</h3>
            <p>Are you sure you want to delete <strong>{noteToDelete.title}</strong>?</p>
            <p className={styles.warningText}>This action cannot be undone.</p>
            
            <div className={styles.modalButtons}>
              <button 
                className={styles.cancelButton}
                onClick={handleDeleteCancel}
              >
                Cancel
              </button>
              <button 
                className={`${styles.confirmButton} ${styles.deleteConfirmButton}`}
                onClick={handleDeleteConfirm}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Scholar;
