import React, { useState, useEffect } from 'react';
import styles from '../../assets/styles/admin/notesmanagement.module.css';
import { 
  Search, FilterList, Add, MoreVert, Edit, 
  Delete, CheckCircle, Cancel, Visibility,
  ArrowForward as ArrowForwardIcon
} from '@mui/icons-material';

const NotesManagement = () => {
  const [loading, setLoading] = useState(true);
  const [notes, setNotes] = useState([]);
  const [showActions, setShowActions] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [filters, setFilters] = useState({
    status: 'all',
    subject: 'all',
    user: 'all'
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    // Simulate API call to fetch notes
    setTimeout(() => {
      const mockNotes = [
        {
          id: 1,
          title: 'Introduction to Calculus',
          subject: 'Mathematics',
          user: 'john.doe@example.com',
          status: 'published',
          views: 245,
          downloads: 78,
          createdAt: '2023-10-15T10:30:00Z',
          updatedAt: '2023-10-16T14:20:00Z'
        },
        {
          id: 2,
          title: 'Organic Chemistry Basics',
          subject: 'Chemistry',
          user: 'jane.smith@example.com',
          status: 'published',
          views: 189,
          downloads: 42,
          createdAt: '2023-10-12T09:15:00Z',
          updatedAt: '2023-10-14T11:45:00Z'
        },
        {
          id: 3,
          title: 'Modern Literature Analysis',
          subject: 'Literature',
          user: 'alex.johnson@example.com',
          status: 'pending',
          views: 0,
          downloads: 0,
          createdAt: '2023-10-18T16:20:00Z',
          updatedAt: '2023-10-18T16:20:00Z'
        },
        {
          id: 4,
          title: 'Quantum Physics Principles',
          subject: 'Physics',
          user: 'sarah.williams@example.com',
          status: 'published',
          views: 312,
          downloads: 95,
          createdAt: '2023-10-05T08:40:00Z',
          updatedAt: '2023-10-10T13:25:00Z'
        },
        {
          id: 5,
          title: 'World War II: Causes and Effects',
          subject: 'History',
          user: 'michael.brown@example.com',
          status: 'rejected',
          views: 0,
          downloads: 0,
          createdAt: '2023-10-17T14:10:00Z',
          updatedAt: '2023-10-19T09:30:00Z'
        }
      ];
      
      setNotes(mockNotes);
      setLoading(false);
    }, 1000);
  }, []);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const handleNoteAction = (action, noteId) => {
    console.log(`Action: ${action}, Note ID: ${noteId}`);
    
    if (action === 'edit') {
      const noteToEdit = notes.find(note => note.id === noteId);
      setSelectedNote(noteToEdit);
    } else if (action === 'delete') {
      // In a real app, you would call an API to delete the note
      setNotes(notes.filter(note => note.id !== noteId));
      setShowActions(null);
    } else if (action === 'approve') {
      // In a real app, you would call an API to approve the note
      setNotes(notes.map(note => 
        note.id === noteId ? { ...note, status: 'published' } : note
      ));
      setShowActions(null);
    } else if (action === 'reject') {
      // In a real app, you would call an API to reject the note
      setNotes(notes.map(note => 
        note.id === noteId ? { ...note, status: 'rejected' } : note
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
      subject: 'all',
      user: 'all'
    });
  };

  const filteredNotes = notes.filter(note => {
    return (
      (filters.status === 'all' || note.status === filters.status) &&
      (filters.subject === 'all' || note.subject === filters.subject) &&
      (filters.user === 'all' || note.user === filters.user)
    );
  });

  return (
    <div className={styles.notesManagementContainer}>
      <div className={styles.sectionTitle}>
        <h2>Notes Management</h2>
      </div>
      
      <div className={styles.actionBar}>
        <div className={styles.searchBar}>
          <Search className={styles.searchIcon} />
          <input 
            type="text" 
            placeholder="Search notes..." 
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
            <Add /> Add Note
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
              <option value="published">Published</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>Subject:</label>
            <select 
              name="subject" 
              value={filters.subject}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Chemistry">Chemistry</option>
              <option value="Physics">Physics</option>
              <option value="Literature">Literature</option>
              <option value="History">History</option>
            </select>
          </div>
          
          <div className={styles.filterGroup}>
            <label>User:</label>
            <select 
              name="user" 
              value={filters.user}
              onChange={handleFilterChange}
              className={styles.filterSelect}
            >
              <option value="all">All</option>
              <option value="john.doe@example.com">john.doe@example.com</option>
              <option value="jane.smith@example.com">jane.smith@example.com</option>
              <option value="alex.johnson@example.com">alex.johnson@example.com</option>
              <option value="sarah.williams@example.com">sarah.williams@example.com</option>
              <option value="michael.brown@example.com">michael.brown@example.com</option>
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
        <div className={styles.notesTable}>
          <div className={styles.tableHeader}>
            <div className={styles.tableCell}>Title</div>
            <div className={styles.tableCell}>Subject</div>
            <div className={styles.tableCell}>User</div>
            <div className={styles.tableCell}>Status</div>
            <div className={styles.tableCell}>Views</div>
            <div className={styles.tableCell}>Downloads</div>
            <div className={styles.tableCell}>Created</div>
            <div className={styles.tableCell}>Actions</div>
          </div>
          
          {loading ? (
            <div className={styles.loading}>Loading notes...</div>
          ) : filteredNotes.length === 0 ? (
            <div className={styles.noResults}>No notes found matching your filters.</div>
          ) : (
            <div className={styles.tableBody}>
              {filteredNotes.map(note => (
                <div key={note.id} className={styles.tableRow}>
                  <div className={styles.tableCell} data-label="Title">{note.title}</div>
                  <div className={styles.tableCell} data-label="Subject">{note.subject}</div>
                  <div className={styles.tableCell} data-label="User">{note.user}</div>
                  <div className={styles.tableCell} data-label="Status">
                    <span className={`${styles.statusBadge} ${styles[note.status]}`}>
                      {note.status === 'published' && <CheckCircle fontSize="small" />}
                      {note.status === 'pending' && <Visibility fontSize="small" />}
                      {note.status === 'rejected' && <Cancel fontSize="small" />}
                      {note.status}
                    </span>
                  </div>
                  <div className={styles.tableCell} data-label="Views">{note.views}</div>
                  <div className={styles.tableCell} data-label="Downloads">{note.downloads}</div>
                  <div className={styles.tableCell} data-label="Created">{formatDate(note.createdAt)}</div>
                  <div className={styles.tableCell} data-label="Actions">
                    <div className={styles.actionsCell}>
                      <button 
                        className={styles.actionMenuButton}
                        onClick={() => setShowActions(showActions === note.id ? null : note.id)}
                      >
                        <MoreVert />
                      </button>
                      
                      {showActions === note.id && (
                        <div className={styles.actionMenu}>
                          <button onClick={() => handleNoteAction('view', note.id)}>
                            <Visibility fontSize="small" /> View
                          </button>
                          <button onClick={() => handleNoteAction('edit', note.id)}>
                            <Edit fontSize="small" /> Edit
                          </button>
                          {note.status === 'pending' && (
                            <>
                              <button onClick={() => handleNoteAction('approve', note.id)}>
                                <CheckCircle fontSize="small" /> Approve
                              </button>
                              <button onClick={() => handleNoteAction('reject', note.id)}>
                                <Cancel fontSize="small" /> Reject
                              </button>
                            </>
                          )}
                          <button 
                            onClick={() => handleNoteAction('delete', note.id)}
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
      
      {selectedNote && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <h2>Edit Note</h2>
              <button className={styles.closeButton} onClick={() => setSelectedNote(null)}>×</button>
            </div>
            <div className={styles.modalContent}>
              <div className={styles.formGroup}>
                <label>Title</label>
                <input type="text" defaultValue={selectedNote.title} />
              </div>
              <div className={styles.formGroup}>
                <label>Subject</label>
                <select defaultValue={selectedNote.subject}>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Physics">Physics</option>
                  <option value="Literature">Literature</option>
                  <option value="History">History</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Status</label>
                <select defaultValue={selectedNote.status}>
                  <option value="published">Published</option>
                  <option value="pending">Pending</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Content Preview</label>
                <textarea 
                  rows="5" 
                  defaultValue="Note content preview would go here..."
                  readOnly
                ></textarea>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <button className={styles.cancelButton} onClick={() => setSelectedNote(null)}>
                Cancel
              </button>
              <button className={styles.saveButton}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotesManagement;