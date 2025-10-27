"use client";

import React, { useState, useRef } from 'react';
import styles from '../../assets/styles/dashboard/uploadnotesmodal.module.css';
import CloseIcon from '@mui/icons-material/Close';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DescriptionIcon from '@mui/icons-material/Description';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';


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

// Accept token as a prop (passed from SSR parent)
const UploadNoteModal = ({ onClose, onSuccess, token }) => {
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    courseCode: '',
    category: '',
    customCategory: '',
    excerpt: '',
    isPublic: true,
  });
  const [file, setFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    // If changing category, reset customCategory if not 'Other'
    if (name === 'category' && value !== 'Other') {
      setFormData({
        ...formData,
        [name]: value,
        customCategory: '',
      });
    } else {
      setFormData({
        ...formData,
        [name]: type === 'checkbox' ? checked : value,
      });
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: null,
      });
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;


    // Check file size (5MB limit, matches UI)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setErrors({
        ...errors,
        file: 'File size exceeds 5MB limit',
      });
      return;
    }

    // Check file type
    const allowedTypes = ['application/pdf'];
    if (!allowedTypes.includes(selectedFile.type)) {
      setErrors({
        ...errors,
        file: 'Only PDF are allowed',
      });
      return;
    }

    setFile(selectedFile);
    setErrors({
      ...errors,
      file: null,
    });

    // Create file preview
    if (selectedFile.type === 'application/pdf') {
      setFilePreview({
        type: 'pdf',
        name: selectedFile.name,
        size: formatFileSize(selectedFile.size),
      });
    } else {
      setFilePreview({
        type: 'text',
        name: selectedFile.name,
        size: formatFileSize(selectedFile.size),
      });
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' bytes';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.courseCode.trim()) newErrors.courseCode = 'Course code is required';
    if (!formData.category) newErrors.category = 'Category is required';
    if (formData.category === 'Other' && !formData.customCategory.trim()) newErrors.customCategory = 'Please enter a custom category';
    if (!file) newErrors.file = 'File is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsUploading(true);
    setUploadStatus(null);
    
    try {
      // Step 1: Get presigned URL from our API

      const presignResponse = await fetch('/api/upload/presign', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          fileSize: file.size,
        }),
      });
      
      const presignData = await presignResponse.json();
      
      if (!presignResponse.ok) {
        throw new Error(presignData.message || 'Error getting upload URL');
      }

      // Step 2: Upload file directly to R2 using presigned URL
      const uploadResponse = await fetch(presignData.presignedUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Error uploading file to storage');
      }

      // Step 3: Save metadata to database

      const metadataResponse = await fetch('/api/upload/save-metadata', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          title: formData.title,
          courseCode: formData.courseCode,
          category: formData.category === 'Other' ? formData.customCategory : formData.category,
          excerpt: formData.excerpt,
          fileUrl: presignData.publicUrl,
          fileKey: presignData.fileKey,
          isPublic: formData.isPublic,
        }),
      });
      
      const metadataData = await metadataResponse.json();
      
      if (!metadataResponse.ok) {
        throw new Error(metadataData.message || 'Error saving note metadata');
      }
      
      setUploadStatus({
        success: true,
        message: 'Note uploaded successfully!',
      });
      
      // Notify parent component
      if (onSuccess) {
        setTimeout(() => {
          onSuccess(metadataData.note);
          onClose();
        }, 2000);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setUploadStatus({
        success: false,
        message: error.message || 'Failed to upload note. Please try again.',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const getFileIcon = () => {
    if (!filePreview) return null;
    
    return filePreview.type === 'pdf' ? 
      <PictureAsPdfIcon className={styles.fileTypeIcon} /> : 
      <TextSnippetIcon className={styles.fileTypeIcon} />;
  };

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Upload New Note</h2>
          <button onClick={onClose} className={styles.closeButton}>
            <CloseIcon />
          </button>
        </div>

        <div className={styles.modalBody}>
          {uploadStatus ? (
            <div className={`${styles.uploadStatus} ${uploadStatus.success ? styles.success : styles.error}`}>
              {uploadStatus.success ? (
                <CheckCircleIcon className={styles.statusIcon} />
              ) : (
                <ErrorIcon className={styles.statusIcon} />
              )}
              <p>{uploadStatus.message}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className={styles.uploadForm}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label htmlFor="title">Title *</label>
                  <input
                    type="text"
                    id="title"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    placeholder="e.g., Introduction to Calculus"
                    className={errors.title ? styles.errorInput : ''}
                  />
                  {errors.title && <span className={styles.errorText}>{errors.title}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="courseCode">Course Code *</label>
                  <input
                    type="text"
                    id="courseCode"
                    name="courseCode"
                    value={formData.courseCode}
                    onChange={handleChange}
                    placeholder="e.g., MATH101"
                    className={errors.courseCode ? styles.errorInput : ''}
                  />
                  {errors.courseCode && <span className={styles.errorText}>{errors.courseCode}</span>}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="category">Category *</label>
                  <select
                    id="category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className={errors.category ? styles.errorInput : ''}
                  >
                    <option value="">Select a category</option>
                    {PREDEFINED_COURSES.map((course) => (
                      <option key={course} value={course}>{course}</option>
                    ))}
                    <option value="Other">Other (add your own)</option>
                  </select>
                  {errors.category && <span className={styles.errorText}>{errors.category}</span>}
                  {formData.category === 'Other' && (
                    <div className={styles.formGroup} style={{ marginTop: '0.5rem' }}>
                      <input
                        type="text"
                        id="customCategory"
                        name="customCategory"
                        value={formData.customCategory}
                        onChange={handleChange}
                        placeholder="Enter your course/category"
                        className={errors.customCategory ? styles.errorInput : ''}
                      />
                      {errors.customCategory && <span className={styles.errorText}>{errors.customCategory}</span>}
                    </div>
                  )}
                </div>

                <div className={styles.formGroup}>
                  <label htmlFor="isPublic">Visibility</label>
                  <div className={styles.checkboxGroup}>
                    <input
                      type="checkbox"
                      id="isPublic"
                      name="isPublic"
                      checked={formData.isPublic}
                      onChange={handleChange}
                    />
                    <label htmlFor="isPublic" className={styles.checkboxLabel}>
                      Make this note public (earns royalties)
                    </label>
                  </div>
                </div>

                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label htmlFor="excerpt">Excerpt/Description</label>
                  <textarea
                    id="excerpt"
                    name="excerpt"
                    value={formData.excerpt}
                    onChange={handleChange}
                    placeholder="Brief description of the note content..."
                    rows={3}
                  />
                </div>

                <div className={`${styles.formGroup} ${styles.fullWidth}`}>
                  <label>Upload File *</label>
                  {!file ? (
                    <div 
                      className={`${styles.fileUploadArea} ${errors.file ? styles.errorInput : ''}`}
                      onClick={() => fileInputRef.current.click()}
                    >
                      <CloudUploadIcon className={styles.uploadIcon} />
                      <p>Click to upload or drag and drop</p>
                      <span>Allowed files: PDF (Max 5MB)</span>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept=".pdf"
                        style={{ display: 'none' }}
                      />
                    </div>
                  ) : (
                    <div className={styles.filePreview}>
                      {getFileIcon()}
                      <div className={styles.fileInfo}>
                        <p className={styles.fileName}>{filePreview.name}</p>
                        <span className={styles.fileSize}>{filePreview.size}</span>
                      </div>
                      <button 
                        type="button" 
                        className={styles.removeFileButton}
                        onClick={() => {
                          setFile(null);
                          setFilePreview(null);
                        }}
                      >
                        <CloseIcon />
                      </button>
                    </div>
                  )}
                  {errors.file && <span className={styles.errorText}>{errors.file}</span>}
                </div>
              </div>

              <div className={styles.formActions}>
                <button 
                  type="button" 
                  className={styles.cancelButton}
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className={styles.submitButton}
                  disabled={isUploading}
                >
      {isUploading ? (
        <span style={{ display: 'inline-flex', alignItems: 'center' }}>
          <span style={{ display: 'inline-block', verticalAlign: 'middle', marginRight: '8px' }}>
            <span style={{
              display: 'inline-block',
              width: '24px',
              height: '24px',
              border: '3px solid var(--accent-lime)',
              borderTop: '3px solid var(--secondary)',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              verticalAlign: 'middle',
              boxSizing: 'border-box',
            }} />
          </span>
          Uploading...
          <style>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </span>
      ) : 'Upload Note'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};


export default UploadNoteModal;
