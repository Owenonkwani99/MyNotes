"use client";

import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/dashboard/notes.module.css';
import SearchIcon from '@mui/icons-material/Search';
import FolderIcon from '@mui/icons-material/Folder';
import DescriptionIcon from '@mui/icons-material/Description';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DoneAllRoundedIcon from '@mui/icons-material/DoneAllRounded';
import LockIcon from '@mui/icons-material/Lock';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { useRouter } from 'next/navigation';
import CategoryDropdown from './CategoryDropdown';
import VisibilityIcon from '@mui/icons-material/Visibility';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import DownloadIcon from '@mui/icons-material/Download';
import ShareIcon from '@mui/icons-material/Share';
import CopiedIcon from './CopiedIcon';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
// Removed useAuth import; SSR user/userTier are passed as props
import api from '../../lib/axios';
import UploadNotesModal from './UploadNotesModal';
import { format } from 'date-fns';
// Removed getAuthorizationHeaders import (no longer needed)

// Predefined course categories
const PREDEFINED_COURSES = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Engineering',
  'Economics',
  'Business Administration',
  'Psychology',
  'Literature',
  'History',
  'Political Science',
  'Sociology',
  'Philosophy',
  'Languages',
  'Art History',
  'Music Theory',
  'Environmental Science',
  'Statistics',
  'Medicine',
  'Law'
];

const Notes = ({ userTier, initialSearch = '', initialCategory = null }) => {
  // ...existing code...
  // Remove all router.query usage. Use initialCategory and initialSearch props for SSR hydration.
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState(initialSearch);
  const [selectedCategories, setSelectedCategories] = useState(initialCategory ? [initialCategory] : ['All Notes']);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [filteredNotes, setFilteredNotes] = useState([]);
  // SSR user prop can be passed if needed; remove client-side user logic
  const [bookmarkedNotes, setBookmarkedNotes] = useState(new Set());
  const [isBookmarking, setIsBookmarking] = useState(null);
  const [notesData, setNotesData] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [availableCategories, setAvailableCategories] = useState([]);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(null);
  const isFreeUser = userTier === 'Free';
  const router = useRouter(); // Only for navigation, not for query

  // Add this function to handle search input changes
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
  };

  // Handle clearing the search
  const clearSearch = () => {
    setSearchQuery('');
    setDebouncedSearchQuery('');
    // No router.query or URL update needed in App Router
  };
  useEffect(() => {
    // Auto-focus the search field for a better UX on mount
    if (typeof window !== 'undefined') {
      const searchInput = document.querySelector(`.${styles.searchBar} input`);
      if (searchInput) {
        setTimeout(() => {
          searchInput.focus();
        }, 500);
      }
    }
  }, []);
  // Fetch notes from API
  const fetchNotes = async () => {
  if (typeof window === 'undefined') return [];
    
    setIsLoading(true);
    setError(null);
    
    try {
  // Removed getAuthorizationHeaders usage (no longer needed)
      const response = await fetch('/api/notes');
      
      if (!response.ok) {
        throw new Error('Failed to fetch notes');
      }
      
      const data = await response.json();
      
      // Format the notes data
      const formattedNotes = data.notes.map(note => ({
        ...note,
        date: format(new Date(note.createdAt), 'yyyy-MM-dd')
      }));
      
      setNotesData(formattedNotes);
      setFilteredNotes(formattedNotes);
      
      // Extract unique categories
      const categories = [...new Set(formattedNotes.map(note => note.category))];
      setAvailableCategories(categories);
      
      return formattedNotes;
    } catch (error) {
      console.error('Error fetching notes:', error);
      setError('Failed to load notes. Please try again.');
      return [];
    } finally {
      setIsLoading(false);
    }
  };
  // Load notes and bookmarked notes on component mount
  useEffect(() => {
  if (typeof window === 'undefined') return;
    
    const loadData = async () => {
      const notes = await fetchNotes();
      await loadBookmarkedNotes();
    };
    
    loadData();
  }, []);
  const loadBookmarkedNotes = async () => {
  if (typeof window === 'undefined') return new Set();
    
    try {
  // Removed getAuthorizationHeaders usage (no longer needed)
      const response = await fetch('/api/bookmarks');
      
      if (!response.ok) {
        throw new Error('Failed to fetch bookmarks');
      }
      
      const data = await response.json();
      const bookmarkedIds = new Set(data.bookmarks.map(bookmark => bookmark.noteId));
      setBookmarkedNotes(bookmarkedIds);
      return bookmarkedIds;
    } catch (error) {
      console.error('Error loading bookmarks:', error);
      return new Set();
    }
  };

  const handleBookmark = async (noteId) => {
    setIsBookmarking(noteId);
    try {
      if (bookmarkedNotes.has(noteId)) {
        // Remove bookmark - using the correct endpoint with [id]
  // Removed getAuthorizationHeaders usage (no longer needed)
        const response = await fetch(`/api/bookmarks/${noteId}`, {
          method: 'DELETE'
        });
        
        if (!response.ok) {
          throw new Error('Failed to remove bookmark');
        }
        
        setBookmarkedNotes(prev => {
          const newSet = new Set(prev);
          newSet.delete(noteId);
          return newSet;
        });
      } else {
        // Add bookmark
  // Removed getAuthorizationHeaders usage (no longer needed)
        const response = await fetch('/api/bookmarks', {
          method: 'POST',
          body: JSON.stringify({ noteId })
        });
        
        if (!response.ok) {
          throw new Error('Failed to add bookmark');
        }
        
        setBookmarkedNotes(prev => new Set([...prev, noteId]));
      }
    } catch (error) {
      console.error('Error toggling bookmark:', error);
    } finally {
      setIsBookmarking(null);
    }
  };

  // Filter notes based on search query and selected categories
  useEffect(() => {
    if (notesData.length === 0) return;
    
    const filtered = notesData.filter(note => {
      // Make search case-insensitive and handle null/undefined values properly
      const matchesSearch = searchQuery === '' || (
        (note.title?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (note.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (note.courseCode?.toLowerCase().includes(searchQuery.toLowerCase()))
      );
      
      const matchesCategory = 
        selectedCategories.includes('All Notes') ||
        selectedCategories.includes(note.category);
      
      return matchesSearch && matchesCategory;
    });
    
    
    setFilteredNotes(filtered);
  }, [searchQuery, selectedCategories, notesData]);

  const handleAddCategory = (category) => {
    let updatedCategories;
    if (category === 'All Notes') {
      updatedCategories = ['All Notes'];
    } else {
      updatedCategories = selectedCategories.includes('All Notes') 
        ? [category]
        : [...selectedCategories.filter(cat => cat !== 'All Notes'), category];
    }
    setSelectedCategories(updatedCategories);
    setIsDropdownOpen(false);
  };

  const handleRemoveCategory = (categoryToRemove) => {
    const newCategories = selectedCategories.filter(category => category !== categoryToRemove);
    if (newCategories.length === 0) {
      setSelectedCategories(['All Notes']);
    } else {
      setSelectedCategories(newCategories);
    }
  };

  const handleCategoryClick = (category) => {
    if (category === 'All Notes') {
      setSelectedCategories(['All Notes']);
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

  const getAvailableCategories = () => {
    return PREDEFINED_COURSES.filter(
      category => !selectedCategories.includes(category)
    );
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

  const [copiedNoteId, setCopiedNoteId] = useState(null);

  const handleNoteAction = (action, note) => {
    switch (action) {
      case 'view':
        router.push(`/dashboard/notes/${note.id}`);
        break;
      case 'share':
        if (typeof window !== 'undefined') {
          const shareUrl = `${window.location.origin}/dashboard/notes/${note.id}`;
          navigator.clipboard.writeText(shareUrl)
            .then(() => {
              setCopiedNoteId(note.id);
              setTimeout(() => setCopiedNoteId(null), 1500);
            })
            .catch(err => console.error('Failed to copy link:', err));
        }
        break;
      case 'download':
        if (userTier === 'Free') {
          router.push('/dashboard/upgrade');
        } else if (note.fileUrl) {
          // Fetch the file as a blob to force download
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
                // Create a blob URL
                const blobUrl = URL.createObjectURL(blob);
                
                // Create a temporary link element
                const link = document.createElement('a');
                link.href = blobUrl;
                link.download = note.title || 'download.pdf';
                document.body.appendChild(link);
                link.click();
                  // Clean up
                document.body.removeChild(link);
                URL.revokeObjectURL(blobUrl);
                
                // Track download for analytics
                if (typeof window !== 'undefined') {
                  try {
                    const downloadedDocs = JSON.parse(localStorage.getItem('downloadedDocuments') || '{}');
                    downloadedDocs[note.id] = true;
                    localStorage.setItem('downloadedDocuments', JSON.stringify(downloadedDocs));
                  } catch (err) {
                    console.error('Failed to track download:', err);
                  }
                }
                
                setIsDownloading(null);
              })
              .catch(error => {
                console.error('Download failed:', error);
                alert('Failed to download the file. Please try again later.');
                setIsDownloading(null);
              });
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

  const renderAdBanner = () => {
    if (!isFreeUser) return null;

    return (
      <div className={styles.adBanner}>
        <div className={styles.adContent}>
          <h3>Upgrade Plan</h3>
          <p>Enjoy an ad-free experience and unlock premium features</p>
          <button 
            className={styles.upgradeButton}
            onClick={() => router.push('/dashboard/upgrade')}
          >
            Learn More
          </button>
        </div>
      </div>
    );
  };

  

  const handleUploadSuccess = (newNote) => {
    // Format the new note
    const formattedNote = {
      ...newNote,
      date: format(new Date(newNote.createdAt), 'yyyy-MM-dd')
    };
    
    // Add the new note to the list
    setNotesData(prev => [formattedNote, ...prev]);
    
    // Update available categories if needed
    if (!availableCategories.includes(formattedNote.category)) {
      setAvailableCategories(prev => [...prev, formattedNote.category]);
    }
    
    // Close the modal
    setShowUploadModal(false);
  };

  return (
    <div className={styles.notesContainer}>
      <div className={styles.notesHeader}>
        <h1>My Notes</h1>
        {isFreeUser && ( 
        <button 
          className={`${styles.createButton} ${styles.locked}`} 
          onClick={() => router.push('/dashboard/scholar-program')}>
          <LockIcon fontSize="small" />
          <DescriptionIcon /> Upload Notes
          <span className={styles.proBadge}>PRO</span>
        </button>
        )}
        {!isFreeUser && (
        <button className={`${styles.createButton}`} onClick={() => setShowUploadModal(true)}>
          <DescriptionIcon /> Upload Notes
        </button>
        )}
      </div>

      {renderAdBanner()}

      <div className={styles.toolBar}>
        <div className={styles.searchBar}>
          <SearchIcon />
          <input
            type="text"
            placeholder={`Search notes, Course Code, or Excerpt${selectedCategories.includes('All Notes') ? '...' : ' in ' + selectedCategories.join(', ') + '...'}`}
            value={searchQuery}
            onChange={handleSearchChange}
            autoComplete="off"
            spellCheck="false"          />
          {typeof window !== 'undefined' && searchQuery && (
            <button 
              className={styles.clearSearchButton}
              onClick={clearSearch}
              title="Clear search"
            >
              <CloseIcon fontSize="small" />
            </button>
          )}
        </div>
      </div>

      <div className={styles.categoriesSection}>
        <h2>Categories</h2>
        <div className={styles.categoryList}>
          {selectedCategories.map((category) => (
            <button 
              key={category} 
              className={`${styles.categoryButton} ${category === 'All Notes' ? styles.active : ''}`}
              onClick={() => handleCategoryClick(category)}
            >
              <FolderIcon /> {category}
              {category !== 'All Notes' && (
                <button
                  className={styles.removeCategoryButton}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveCategory(category);
                  }}
                >
                  <CloseIcon fontSize="small" />
                </button>
              )}
            </button>
          ))}
          <button className={styles.addCategoryButton} onClick={() => setIsDropdownOpen(true)}>
            <AddIcon />
          </button>
        </div>
      </div>

      <CategoryDropdown
        isOpen={isDropdownOpen}
        onClose={() => setIsDropdownOpen(false)}
        onSelect={handleAddCategory}
        availableCategories={getAvailableCategories()}
        selectedCategories={selectedCategories}
      />

    

      {isLoading ? (
        <div className={styles.notesList}>
          {[...Array(6)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : (
        <div className={styles.notesList}>
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note) => (
              <div key={note.id} className={styles.noteCard}>
                <div className={`${styles.noteIcon} ${styles[note.type]}`}>
                  {getNoteIcon(note.type)}
                </div>
                <div className={styles.noteContent}>
                  <h3>{note.title}</h3>
                  <div className={styles.courseCode}>{note.courseCode}</div>
                  <p>{note.excerpt || 'No description available'}</p>
                  <div className={styles.noteInfo}>
                    <span className={styles.category}>{note.category}</span>
                    <span className={styles.date}>{note.date}</span>
                  </div>
                  <div className={styles.noteActions}>
                    <button onClick={() => handleNoteAction('view', note)} title="View">
                      <VisibilityIcon />
                    </button>                    <button 
                      onClick={() => handleBookmark(note.id)}
                      disabled={isBookmarking === note.id}
                      className={styles.bookmarkButton}
                      title={typeof window !== 'undefined' && bookmarkedNotes.has(note.id) ? "Remove bookmark" : "Add bookmark"}
                    >
                      {typeof window === 'undefined' ? (
                        <BookmarkBorderIcon />
                      ) : isBookmarking === note.id ? (
                        <div className={styles.loadingSpinner}></div>
                      ) : bookmarkedNotes.has(note.id) ? (
                        <DoneAllRoundedIcon style={{ color: 'var(--accent-lime)' }} />
                      ) : (
                        <BookmarkBorderIcon />
                      )}
                    </button>
                    <button onClick={() => handleNoteAction('share', note)} title={copiedNoteId === note.id ? "Copied!" : "Share"}>
                      {copiedNoteId === note.id ? <CopiedIcon /> : <ShareIcon />}
                    </button>
                    <button 
                      onClick={() => handleNoteAction('download', note)}
                      className={userTier === 'Free' ? styles.proFeature : ''}
                      disabled={isDownloading === note.id}
                      title="Download"
                    >
                      {typeof window === 'undefined' ? (
                        <DownloadIcon />
                      ) : isDownloading === note.id ? (
                        <div className={styles.loadingSpinner}></div>
                      ) : (
                        <DownloadIcon />
                      )}
                      {userTier === 'Free' && <span className={styles.proLabel}>PRO</span>}
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className={styles.noResults}>
              {searchQuery ? (
                <p>No notes found matching "{searchQuery}" in {selectedCategories.join(', ')}.</p>
              ) : selectedCategories.includes('All Notes') ? (
                <p>No notes found. Upload your first note to get started!</p>
              ) : (
                <p>No notes found in {selectedCategories.join(', ')}</p>
              )}
            </div>
          )}
        </div>
      )}



      {showUploadModal && (
        <UploadNotesModal 
          onClose={() => setShowUploadModal(false)} 
          onSuccess={handleUploadSuccess}
        />
      )}
    </div>
  );
};

export default Notes; 