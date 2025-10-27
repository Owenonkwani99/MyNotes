"use client";

import React, { useState, useEffect, useRef } from 'react';
import styles from '../../assets/styles/dashboard/notemodal.module.css';
import CloseIcon from '@mui/icons-material/Close';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import ShareIcon from '@mui/icons-material/Share';
import DownloadIcon from '@mui/icons-material/Download';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import SchoolIcon from '@mui/icons-material/School';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import SendIcon from '@mui/icons-material/Send';
import { useRouter } from 'next/navigation';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';
import axios from 'axios';
// No client-side user logic; SSR userTier is passed as prop
import PDFViewer from './PDFViewer';
import { formatSafeDate } from '../../utils/dateUtils';


const NoteModal = ({ 
  note, 
  onClose, 
  userTier, 
  onBookmarkChange, 
  isStandalonePage = false,
  isPdfPreloaded = false 
}) => {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isBookmarking, setIsBookmarking] = useState(false);
  const router = useRouter();
  const isFreeUser = userTier === 'Free';
  // Bookmarks are not handled in SSR modal
  const [isLoading, setIsLoading] = useState(!isPdfPreloaded);
  const [noteDetails, setNoteDetails] = useState({
    ...note,
    date: formatSafeDate(note.createdAt, 'yyyy-MM-dd', 'Date unavailable')
  });
  const [error, setError] = useState(null);
  const [viewingTime, setViewingTime] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [remainingTime, setRemainingTime] = useState(3); // 3 minutes for free users
  const [isDownloading, setIsDownloading] = useState(null); 
  
  // PDF specific state
  const [pdfError, setPdfError] = useState(null);

  // Add this state to track iframe loading
  const [iframeLoaded, setIframeLoaded] = useState(false);

  // Add this new state at the top of your component with your other states
  const [alert, setAlert] = useState({ show: false, message: '', type: '', action: null });

  // AI chat state
  const [showAIChat, setShowAIChat] = useState(false);
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  
  // Refs
  const contentRef = useRef(null);
  const aiInputRef = useRef(null);

  // IMPORTANT: Check lock status first, before any other effects run
  useEffect(() => {
    if (isFreeUser && note && note.id) {
      try {
        // Check if this note has been viewed before
        const viewedNotes = JSON.parse(localStorage.getItem('viewedNotes') || '{}');
        
        if (viewedNotes[note.id]) {
          // This note has been viewed before - lock it immediately
          console.log('Note was previously viewed - locking:', note.id);
          setIsLocked(true);
          setRemainingTime(0);
        }
      } catch (err) {
        console.error('Error checking note view history:', err);
      }
    }
  }, [isFreeUser, note]);
  
  // This effect runs when the note is first viewed
  useEffect(() => {
    if (isFreeUser && !isLocked && note && note.id) {
      console.log('Recording first view of note:', note.id);
      try {
        // Mark this note as viewed in localStorage
        const viewedNotes = JSON.parse(localStorage.getItem('viewedNotes') || '{}');
        
        // Only add it if it's not already there
        if (!viewedNotes[note.id]) {
          viewedNotes[note.id] = {
            firstViewed: new Date().toISOString(),
            locked: false
          };
          localStorage.setItem('viewedNotes', JSON.stringify(viewedNotes));
        }
      } catch (err) {
        console.error('Error recording note view:', err);
      }
    }
  }, [isFreeUser, isLocked, note]);
  
  // Timer for countdown - ensure it marks as locked in localStorage at the end
  useEffect(() => {
    if (isFreeUser && !isLocked && remainingTime > 0) {
      console.log('Starting timer for note:', note.id, 'Time remaining:', remainingTime);
      
      const timer = setInterval(() => {
        setRemainingTime(prev => {
          const newTime = Math.max(0, prev - 1);
          console.log('Timer tick - remaining:', newTime);
          
          // If time reached zero, lock it and update localStorage
          if (newTime === 0) {
            clearInterval(timer);
            setIsLocked(true);
            
            try {
              const viewedNotes = JSON.parse(localStorage.getItem('viewedNotes') || '{}');
              viewedNotes[note.id] = {
                ...viewedNotes[note.id],
                locked: true,
                expiryTime: new Date().toISOString()
              };
              localStorage.setItem('viewedNotes', JSON.stringify(viewedNotes));
              console.log('Note locked in localStorage:', note.id);
            } catch (err) {
              console.error('Error updating locked status:', err);
            }
          }
          
          return newTime;
        });
      }, 60000); // 60000 ms = 1 minute
      
      return () => {
        console.log('Clearing timer for note:', note.id);
        clearInterval(timer);
      };
    }
  }, [isFreeUser, isLocked, remainingTime, note]);

  // Focus the AI input when chat opens
  useEffect(() => {
    if (showAIChat && aiInputRef.current) {
      aiInputRef.current.focus();
    }
  }, [showAIChat]);

  // Only check bookmark status, do not refetch note details
  useEffect(() => {
    const fetchBookmarkStatus = async () => {
      setError(null);
      try {
        const bookmarkResponse = await fetch('/api/bookmarks');
        if (!bookmarkResponse.ok) {
          throw new Error('Failed to fetch bookmarks');
        }
        const bookmarkData = await bookmarkResponse.json();
        const bookmarkedIds = new Set(bookmarkData.bookmarks.map(bookmark => bookmark.noteId));
        setIsBookmarked(bookmarkedIds.has(note.id));
      } catch (error) {
        console.error('Error fetching bookmarks:', error);
        setError('Failed to load bookmark status. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookmarkStatus();
  }, [note.id]);
  // Removed bookmark status fetching for SSR modal

  const handleUpgrade = () => {
    router.push('/dashboard/upgrade');
  };

  const handleBookmark = async () => {
    setIsBookmarking(true);
    try {
      if (isBookmarked) {
        // Remove bookmark
  // Removed getAuthorizationHeaders usage (no longer needed)
        const response = await fetch(`/api/bookmarks/${note.id}`, {
          method: 'DELETE',
          headers
        });
        
        if (!response.ok) {
          throw new Error('Failed to remove bookmark');
        }
        
        setIsBookmarked(false);
      } else {
        // Add bookmark
  // Removed getAuthorizationHeaders usage (no longer needed)
        const response = await fetch('/api/bookmarks', {
          method: 'POST',
          headers,
          body: JSON.stringify({ noteId: note.id })
        });
        
        if (!response.ok) {
          throw new Error('Failed to add bookmark');
        }
        
        setIsBookmarked(true);
        
        // Also track bookmark engagement for royalty calculation
        axios.post('/api/notes/track-engagement', {
          noteId: note.id,
          engagementType: 'bookmark'
        }).catch(err => console.error('Failed to track bookmark engagement:', err));
      }
      
      // Notify parent component about the change
      if (onBookmarkChange) {
        onBookmarkChange(note.id, !isBookmarked);
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    } finally {
      setIsBookmarking(false);
    }
  };

  const handleAction = (action) => {
    switch (action) {
      case 'bookmark':
        handleBookmark();
        break;
      case 'share':
        // Create a shareable link
        const shareUrl = `${window.location.origin}/notes/${note.id}`;
        navigator.clipboard.writeText(shareUrl)
          .then(() => alert('Link copied to clipboard!'))
          .catch(err => console.error('Failed to copy link:', err));
        break;
      case 'download':
        if (isFreeUser) {
          router.push('/dashboard/upgrade');
        } else if (noteDetails.fileUrl) {
          // Create a temporary link element
          setIsDownloading(note.id);
          try {
            fetch(noteDetails.fileUrl)
              .then(response => {
                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.blob();
              })
              .then(blob => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = noteDetails.title || 'download'; // Set a default filename if title is not available
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(link.href);
                
                // Track that this document has been downloaded
                const downloadedDocs = JSON.parse(localStorage.getItem('downloadedDocuments') || '{}');
                downloadedDocs[noteDetails.id] = true;
                localStorage.setItem('downloadedDocuments', JSON.stringify(downloadedDocs));
                
                // Track download engagement for royalty calculation
                axios.post('/api/notes/track-engagement', {
                  noteId: noteDetails.id,
                  engagementType: 'download'
                }).catch(err => console.error('Failed to track download engagement:', err));
                
                // Check if we should redirect to study after download
                const pendingStudyId = localStorage.getItem('pendingStudyAfterDownload');
                if (pendingStudyId === noteDetails.id) {
                  localStorage.removeItem('pendingStudyAfterDownload');
                  setTimeout(() => proceedToStudyWithAI(), 1000); // Short delay to ensure download starts
                }
                
                setIsDownloading(null);
              })
              .catch(error => {
                console.error('Download failed:', error);
                alert('Failed to download the file. Please try again later.');
                setIsDownloading(null);
              })
              .finally(() => setIsDownloading(null));
          } catch (error) {
            console.error('Download error:', error);
            alert('There was an error initiating the download. Please try again later.');
            setIsDownloading(null);
          }
        }
        break;
      default:
        break;
    }
  };



  // Function to call the AI API
  const callAI = async (message) => {
    if (!message.trim()) return;
    
    // Add user message to chat
    setAiMessages(prev => [...prev, { role: 'user', content: message }]);
    setAiInput('');
    setIsAiLoading(true);
    
    try {
      // Call your backend AI API
      const response = await axios.post('/api/chat', {
        message,
        noteContext: {
          id: noteDetails.id,
          title: noteDetails.title,
          courseCode: noteDetails.courseCode,
          category: noteDetails.category,
          fileUrl: noteDetails.fileUrl,
          content: noteDetails.content || noteDetails.excerpt
        }
      }, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      // Add AI response to chat
      setAiMessages(prev => [...prev, { 
        role: 'assistant', 
        content: response.data.message
      }]);
      
    } catch (error) {
      console.error('Error calling AI:', error);
      setAiMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Sorry, I encountered an error. Please try again.'
      }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Handle sending message to AI
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!aiInput.trim() || isAiLoading) return;
    
    callAI(aiInput);
  };

  const handleStudyWithFullAI = () => {
    // Instead of redirecting, just open the chat panel in context
    setShowAIChat(true);
    
    // Initialize with a welcome message if no messages exist
    if (aiMessages.length === 0) {
      setAiMessages([
        { 
          role: 'system', 
          content: `You are MyComrade, an AI educational assistant. You're helping with the note titled "${noteDetails.title}" in the subject "${noteDetails.category}". 
                    Ensure proper spacing between words and sentences, paragraphs, and sections, and proper punctuation. Formulas should be formatted using LaTeX.` 
        },
        {
          role: 'assistant',
          content: `Hello! I'm your AI study assistant for "${noteDetails.title}". How can I help you understand this material better?`
        }
      ]);
    }
  };
  
  // Handle PDF load error properly and integrate with the modal UI
  const handlePdfError = (error) => {
    console.error('Failed to load PDF:', error);
    setPdfError(`Failed to load PDF document: ${error.message || 'Unknown error'}`);
    setAlert({
      show: true,
      message: 'There was an error loading this PDF. Please check if the file is valid or try again later.',
      type: 'error',
      action: null
    });
  };

  // Updated renderContent function with improved content handling
  const renderContent = () => {
    // Before anything else, check if this note should be locked for free users
    if (isFreeUser) {
      try {
        const viewedNotes = JSON.parse(localStorage.getItem('viewedNotes') || '{}');
        if (viewedNotes[note.id] && (viewedNotes[note.id].locked || remainingTime <= 0)) {
          return (
            <div className={styles.lockOverlay}>
              <WorkspacePremiumIcon className={styles.lockIcon} />
              <h3>Preview Expired</h3>
              <p>This note has already been viewed. Free users can only view each note once for 3 minutes.</p>
              <button onClick={handleUpgrade} className={styles.upgradeButton}>
                Upgrade Now
              </button>
            </div>
          );
        }
      } catch (err) {
        console.error('Error checking lock status:', err);
      }
    }

    // Continue with usual rendering
    if (isLoading) {
      return (
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p>Loading your note...</p>
        </div>
      );
    }
    
    if (error) {
      return <div className={styles.error}>{error}</div>;
    }
    
    if (isLocked || (isFreeUser && remainingTime <= 0)) {
      return (
        <div className={styles.lockOverlay}>
          <WorkspacePremiumIcon className={styles.lockIcon} />
          <h3>Preview Expired</h3>
          <p>Your 3-minute preview has expired. Upgrade now to get unlimited access to all notes.</p>
          <button onClick={handleUpgrade} className={styles.upgradeButton}>
            Upgrade Now
          </button>
        </div>
      );
    }

    // Display the content - using PDFViewer for all content types
    return (
      <div className={`${styles.contentContainer} ${isFreeUser ? styles.freeUser : ''}`} ref={contentRef}>
          <PDFViewer 
            note={noteDetails}
            onError={handlePdfError}
          />
        
        {isFreeUser && !isLocked && (
          <div className={`${styles.timerBadge} ${remainingTime === 1 ? styles.timerUrgent : ''}`}>
            <span>One-time preview: {remainingTime} {remainingTime === 1 ? 'min' : 'mins'} remaining</span>
          </div>
        )}
        
        {isFreeUser && (
          <div 
            className={styles.watermark}
            onClick={handleUpgrade}
            role="button"
            title="Click to upgrade"
          >
            <WorkspacePremiumIcon />
            <span>Upgrade Plan to Download</span>
          </div>
        )}
      </div>
    );
  };

  // Function to proceed to study with AI after download
  const proceedToStudyWithAI = () => {
    handleStudyWithFullAI();
  };

  // Handle closing or navigating back
  const handleClose = () => {
    if (isStandalonePage) {
      router.push('/dashboard/notes');
    } else if (onClose) {
      onClose();
    }
  };

  // Main render method for the modal/page
  return (
    <div className={`${styles.modalOverlay} ${isStandalonePage ? styles.standalonePage : ''}`}>
      <div className={`${styles.modal} ${isStandalonePage ? styles.standaloneModal : ''}`}>
        {/* Left Column - Divided into 3 sections */}
        <div className={styles.leftColumn}>
          {/* Section 1: Header with note details */}
          <div className={styles.noteHeader}>
            <h2>{noteDetails.title || 'Untitled Note'}</h2>
            <div className={styles.metadata}>
              <span>{noteDetails.category}</span>
              {noteDetails.courseCode && <span>• {noteDetails.courseCode}</span>}
              <span>• {noteDetails.date}</span>
            </div>
            
            <div className={styles.actionButtons}>
              <button 
                className={`${styles.actionButton} ${isBookmarked ? styles.active : ''}`}
                onClick={() => handleAction('bookmark')}
                disabled={isBookmarking}
                title={isBookmarked ? 'Remove bookmark' : 'Add bookmark'}
              >
                {isBookmarked ? <DoneAllRoundedIcon /> : <BookmarkBorderIcon />}
              </button>
              
              <button 
                className={styles.actionButton}
                onClick={() => handleAction('share')}
                title="Share note"
              >
                <ShareIcon />
              </button>
              
              <button 
                className={styles.actionButton}
                onClick={() => handleAction('download')}
                disabled={isDownloading === note.id}
                title={isFreeUser ? 'Upgrade to download' : 'Download note'}
              >
                <DownloadIcon />
                {isDownloading === note.id && <div className={styles.spinnerSmall}></div>}
              </button>
              
              <button 
                className={styles.closeButton}
                onClick={handleClose}
                title="Close"
              >
                {isStandalonePage ? <ArrowBackIcon /> : <CloseIcon />}
              </button>
            </div>
          </div>

          {/* Section 2: Study Tools - Removed */}
         

          {/* Section 3: AI Assistant */}
          <div className={styles.aiAssistant}>
            <div className={styles.aiHeader}>
              <h3>
                <SchoolIcon />
                Study Assistant
              </h3>
            </div>
            
            <div className={styles.aiChatMessages}>
              {aiMessages.length === 0 ? (
                <div className={styles.aiChatWelcome}>
                  <AutoAwesomeIcon className={styles.aiWelcomeIcon} />
                  <h4>How can I help you study?</h4>
                  <p>Ask me to explain concepts, summarize content, or answer questions about this note.</p>
                </div>
              ) : (
                aiMessages.filter(msg => msg.role !== 'system').map((message, index) => (
                  <div 
                    key={index}
                    className={`${styles.aiMessage} ${message.role === 'user' ? styles.userMessage : styles.assistantMessage}`}
                  >
                    <div className={styles.messageContent}>
                      {message.role === 'assistant' && <AutoAwesomeIcon className={styles.aiIcon} />}
                      <div className={styles.messageText}>
                        {message.content}
                      </div>
                    </div>
                  </div>
                ))
              )}
              {isAiLoading && (
                <div className={styles.aiTyping}>
                  <div className={styles.typingDot}></div>
                  <div className={styles.typingDot}></div>
                  <div className={styles.typingDot}></div>
                </div>
              )}
            </div>
            
            <form className={styles.aiChatInput} onSubmit={handleSendMessage}>
            <textarea
              placeholder="Ask a question about this note..."
              value={aiInput}
              onChange={(e) => setAiInput(e.target.value)}
              ref={aiInputRef}
              rows="1"
              className={styles.aiTextarea}
            />
              <button 
                type="submit" 
                className={styles.sendButton}
                disabled={isAiLoading || !aiInput.trim()}
                
              >
                <SendIcon />
              </button>
            </form>
          </div>
        </div>
        
        {/* Right Column - Content Area */}
        <div className={styles.rightColumn}>
            {renderContent()}
        </div>
      </div>
    </div>
  );
};


export default NoteModal;