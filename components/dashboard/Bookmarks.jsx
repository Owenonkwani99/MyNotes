"use client";
import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/dashboard/bookmarks.module.css';
import { useRouter } from 'next/navigation';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ShareIcon from '@mui/icons-material/Share';
import DownloadIcon from '@mui/icons-material/Download';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import DescriptionIcon from '@mui/icons-material/Description';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import NoteModal from './NoteModal';
// Removed getAuthorizationHeaders import (no longer needed)

// Placeholder data - same as in Notes component
const allNotes = [
  {
    id: '1',
    title: 'Introduction to React',
    courseCode: 'CS301',
    excerpt: 'React is a JavaScript library for building user interfaces...',
    category: 'Computer Science',
    date: '2024-03-20',
    type: 'text',
    createdAt: '2024-03-20'
  },
  {
    id: '2',
    title: 'Data Structures Notes',
    courseCode: 'CS201',
    excerpt: 'Comprehensive study materials for data structures...',
    category: 'Computer Science',
    date: '2024-03-19',
    type: 'pdf',
    createdAt: '2024-03-19'
  },
  {
    id: '3',
    title: 'Calculus I Review',
    courseCode: 'MATH101',
    excerpt: 'Review of limits, derivatives, and integrals...',
    category: 'Mathematics',
    date: '2024-03-18',
    type: 'pdf',
    createdAt: '2024-03-18'
  },
  {
    id: '4',
    title: 'Physics Lab Report',
    courseCode: 'PHYS202',
    excerpt: 'Experimental results from the pendulum lab...',
    category: 'Physics',
    date: '2024-03-17',
    type: 'text',
    createdAt: '2024-03-17'
  }
];

const Bookmarks = ({ userTier }) => {
  const [bookmarkedNotes, setBookmarkedNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [removingBookmarkId, setRemovingBookmarkId] = useState(null);
  const router = useRouter();
  const isFreeUser = userTier === 'Free';
  const [isDownloading, setIsDownloading] = useState(null);


  useEffect(() => {
    loadBookmarkedNotes();
  }, []);

  const loadBookmarkedNotes = async () => {
    try {
      setIsLoading(true);
      // Using the consistent API endpoint
  // Removed getAuthorizationHeaders usage (no longer needed)
      const response = await fetch('/api/bookmarks', {
        headers
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch bookmarks');
      }
      
      const data = await response.json();
      setBookmarkedNotes(data.bookmarks);
    } catch (error) {
      console.error('Error loading bookmarks:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveBookmark = async (noteId) => {
    setRemovingBookmarkId(noteId);
    try {
      // Using the consistent API endpoint with [id] parameter
      const headers = await getAuthorizationHeaders();
      const response = await fetch(`/api/bookmarks/${noteId}`, {
        method: 'DELETE',
        headers
      });
      
      if (!response.ok) {
        throw new Error('Failed to remove bookmark');
      }
      
      setBookmarkedNotes(prev => prev.filter(bookmark => bookmark.note.id !== noteId));
    } catch (error) {
      console.error('Error removing bookmark:', error);
    } finally {
      setRemovingBookmarkId(null);
    }
  };

  // Handle bookmark change from modal
  const handleBookmarkChange = (noteId, isBookmarked) => {
    if (!isBookmarked) {
      setBookmarkedNotes(prev => prev.filter(bookmark => bookmark.note.id !== noteId));
    }
  };

  const handleNoteAction = (action, note) => {
    switch (action) {
      case 'view':
        setSelectedNote(note);
        router.push(`/dashboard/notes/${note.id}`);
        break;
      case 'share':
        // Create a shareable link
        const shareUrl = `${window.location.origin}/dashboard/notes/${note.id}`;
        navigator.clipboard.writeText(shareUrl)
          .then(() => alert('Link copied to clipboard!'))
          .catch(err => console.error('Failed to copy link:', err));
        break;
      case 'download':
        if (userTier === 'Free') {
          router.push('/dashboard/upgrade');
        } else if (note.fileUrl) {
          //Create a blob url
          setIsDownloading(note.id);
          try {
            fetch(note.fileUrl)
              .then(response => {
                if (!response.ok) {
                  throw new Error(`HTTP error! status: ${response.status}`);
                }
                return response.blob();
              })
              .then(blob => {
                const blobUrl = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = note.title || 'download'; // Set a default filename if title is not available
                document.body.appendChild(link);
                link.click();
                //clean up
                document.body.removeChild(link);
                URL.revokeObjectURL(blobUrl);
                
                // Track download for analytics
                try {
                  const downloadedDocs = JSON.parse(localStorage.getItem('downloadedDocuments') || '{}');
                  downloadedDocs[note.id] = true;
                  localStorage.setItem('downloadedDocuments', JSON.stringify(downloadedDocs));
                } catch (err) {
                  console.error('Failed to track download:', err);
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

  const getNoteIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <PictureAsPdfIcon />;
      case 'text':
        return <TextSnippetIcon />;
      default:
        return <DescriptionIcon />;
    }
  };

  const SkeletonCard = () => (
    <div className={styles.skeletonCard}>
      <div className={styles.skeletonIcon} />
      <div className={styles.skeletonContent}>
        <div className={styles.skeletonTitle} />
        <div className={styles.skeletonCourseCode} />
        <div className={styles.skeletonText} />
        <div className={styles.skeletonText} />
        <div className={styles.skeletonInfo}>
          <div className={styles.skeletonCategory} />
          <div className={styles.skeletonDate} />
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.bookmarksContainer}>
      <div className={styles.bookmarksHeader}>
        <h1>My Bookmarks</h1>
        <div className={styles.bookmarksCount}>
          <DoneAllRoundedIcon className={styles.bookmarkIcon} />
          <span>{bookmarkedNotes.length} bookmarked notes</span>
        </div>
      </div>

      {isLoading ? (
        <div className={styles.notesList}>
          {[...Array(6)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : bookmarkedNotes.length > 0 ? (
        <div className={styles.notesList}>
          {bookmarkedNotes.map((bookmark) => (
            <div key={bookmark.note.id} className={styles.noteCard}>
              <div className={`${styles.noteIcon} ${styles[bookmark.note.type]}`}>
                {getNoteIcon(bookmark.note.type)}
              </div>
              <div className={styles.noteContent}>
                <h3>{bookmark.note.title}</h3>
                <div className={styles.courseCode}>{bookmark.note.courseCode}</div>
                <p>{bookmark.note.excerpt}</p>
                <div className={styles.noteInfo}>
                  <span className={styles.category}>{bookmark.note.category}</span>
                  <span className={styles.date}>
                    {new Date(bookmark.note.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className={styles.noteActions}>
                  <button onClick={() => handleNoteAction('view', bookmark.note)} title="View">
                    <VisibilityIcon />
                  </button>
                  <button 
                    onClick={() => handleRemoveBookmark(bookmark.note.id)} 
                    className={`${styles.actionButton} ${styles.removeButton}`}
                    disabled={removingBookmarkId === bookmark.note.id}
                    title="Remove bookmark"
                  >
                    {removingBookmarkId === bookmark.note.id ? (
                      <div className={styles.loadingSpinner}></div>
                    ) : (
                      <DeleteOutlineIcon />
                    )}
                  </button>
                  <button onClick={() => handleNoteAction('share', bookmark.note)} title="Share">
                    <ShareIcon />
                  </button>
                  <button 
                    onClick={() => handleNoteAction('download', bookmark.note)}
                    className={userTier === 'Free' ? styles.proFeature : ''}
                     disabled={isDownloading === bookmark.note.id}
                     title="Download"
                   
                  >
                    {isDownloading === bookmark.note.id ? (  
                      <div className={styles.loadingSpinner}></div>
                    ) : (
                      <DownloadIcon />
                    )}
                    {userTier === 'Free' && <span className={styles.proLabel}>PRO</span>}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.noBookmarks}>
          <DoneAllRoundedIcon className={styles.emptyIcon} />
          <h2>No bookmarks yet</h2>
          <p>Start bookmarking your favorite notes to access them quickly</p>
          <button 
            className={styles.browseButton}
            onClick={() => router.push('/dashboard/notes')}
          >
            Browse Notes
          </button>
        </div>
      )}

      {selectedNote && (
        <NoteModal
          note={selectedNote}
          onClose={() => setSelectedNote(null)}
          userTier={userTier}
          onBookmarkChange={handleBookmarkChange}
        />
      )}
    </div>
  );
};

export default Bookmarks; 