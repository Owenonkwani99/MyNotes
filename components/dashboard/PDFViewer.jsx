"use client";

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { pdfjs } from 'react-pdf';
import styles from '../../assets/styles/dashboard/pdfviewer.module.css';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import axios from '../../lib/axios';

// Initialize the worker from the public folder - use shared initialization approach
if (typeof window !== 'undefined' && !window.pdfJsInitialized) {
  console.log('Initializing PDF.js worker in PDFViewer.jsx');
  window.pdfjsWorker = window.pdfjsWorker || {};
  pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.js`;
  window.pdfJsInitialized = true;
}

// Dynamically import react-pdf to avoid SSR issues
const PDFDocument = dynamic(
  () => import('react-pdf').then(mod => mod.Document),
  { 
    ssr: false, 
    loading: () => <div className={styles.pdfLoading}>
      <div className={styles.spinner}></div>
      <p>Loading PDF viewer...</p>
    </div> 
  }
);

const PDFPage = dynamic(
  () => import('react-pdf').then(mod => mod.Page),
  { ssr: false }
);

const PDFViewer = ({ 
  note,
  onError = () => {} 
}) => {
  const url = note?.fileUrl;
  const content = note?.content || note?.excerpt;
  const fileType = note?.fileType || note?.type;
  const noteId = note?.id;
  const [numPages, setNumPages] = useState(null);
  const [isPdfFile, setIsPdfFile] = useState(false);
  const pdfContainerRef = useRef(null);
  const [viewStartTime, setViewStartTime] = useState(null);
  const [progress, setProgress] = useState(0);
  const progressThrottleRef = useRef(null);
  const viewTrackedRef = useRef(false);

  // Detect if content is a PDF or regular content
  useEffect(() => {
    const isPdf = 
      fileType === 'pdf' || 
      (url && typeof url === 'string' && url.toLowerCase().endsWith('.pdf'));
    
    if (isPdf !== isPdfFile) {
      setIsPdfFile(isPdf);
    }
  }, [url, fileType, isPdfFile]);

  // Handle PDF load success
  const onDocumentLoadSuccess = ({ numPages: pageCount }) => {
    if (pageCount !== numPages) {
      setNumPages(pageCount);
    }
  };

  // Handle PDF load error
  const onDocumentLoadError = (error) => {
    console.error('Failed to load PDF:', error);
    
    // If there's a worker initialization error, try to reinitialize
    if (error.message && error.message.includes('sendWithPromise')) {
      console.log('Attempting to reinitialize the PDF worker...');
      
      // Ensure window.pdfjsWorker is initialized and retry loading
      if (typeof window !== 'undefined') {
        window.pdfjsWorker = window.pdfjsWorker || {};
        window.pdfJsInitialized = true;
        pdfjs.GlobalWorkerOptions.workerSrc = `/pdf.worker.min.js`;
        
        // Force a re-render by toggling isPdfFile
        setTimeout(() => {
          setIsPdfFile(false);
          setTimeout(() => setIsPdfFile(true), 100);
        }, 500);
      }
    }
    
    onError(error);
  };
  
  // Render regular content (non-PDF)
  const renderRegularContent = () => {
    if (!content) {
      return (
        <div className={styles.pdfPreview}>
          <div className={styles.pdfContent}>
            <PictureAsPdfIcon className={styles.pdfIcon} />
            <p>PDF preview not available (No content provided)</p>
          </div>
        </div>
      );
    }
    
    return (
      <div className={styles.pdfContent}>
        {content}
      </div>
    );
  }

  // Render PDF content with streamlined viewing experience
  const renderPdfContent = () => {
    if (!url) {
      return (
        <div className={styles.pdfPreview}>
          <div className={styles.pdfContent}>
            <PictureAsPdfIcon className={styles.pdfIcon} />
            <p>PDF preview not available (No URL provided)</p>
          </div>
        </div>
      );
    }
    
    return (
      <div className={styles.pdfContent} ref={pdfContainerRef}>
        
          <PDFDocument
            file={url}
            onLoadSuccess={onDocumentLoadSuccess}
            onLoadError={onDocumentLoadError}
            className={styles.pdfDocument}
            loading={
              <div className={styles.pdfLoading}>
                <div className={styles.spinner}></div>
                <p>Loading PDF...</p>
              </div>
            }
            options={{
              cMapUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/cmaps/`,
              cMapPacked: true,
              standardFontDataUrl: `https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/standard_fonts/`,
              disableStream: false,
              disableAutoFetch: false,
              isEvalSupported: true
            }}
            externalLinkTarget="_blank"
          >
            {numPages > 0 && (
              <div className={styles.scrollablePages}>
                {Array.from(new Array(numPages), (el, index) => (
                  <PDFPage 
                    key={`page_${index + 1}`}
                    pageNumber={index + 1}
                    width={pdfContainerRef.current?.clientWidth || undefined}
                    className={styles.pdfPage}
                    renderTextLayer={false}
                    renderAnnotationLayer={false}
                    loading={
                      <div className={styles.pageLoading}>
                        <div className={styles.spinner}></div>
                      </div>
                    }
                  />
                ))}
              </div>
            )}
          </PDFDocument>
        </div>

    );
  };

    // Track engagement function
  const trackEngagement = async (engagementType, duration = null) => {
    if (!noteId) return;
    
    try {
      await axios.post('/api/notes/track-engagement', {
        noteId,
        engagementType,
        duration
      });
      console.log(`Tracked ${engagementType} event for note ${noteId}`);
    } catch (error) {
      console.error(`Error tracking ${engagementType}:`, error);
    }
  };
  
  // Start tracking when component mounts
  useEffect(() => {
    if (noteId) {
      setViewStartTime(Date.now());
      
      // Return cleanup function that tracks the view when component unmounts
      return () => {
        if (viewStartTime && !viewTrackedRef.current) {
          const duration = Math.floor((Date.now() - viewStartTime) / 1000);
          if (duration >= 3) { // Only track if viewed for at least 3 seconds
            trackEngagement('view', duration);
            viewTrackedRef.current = true;
          }
        }
      };
    }
  }, [noteId]);
  
  // Track progress changes with throttling
  useEffect(() => {
    if (!noteId || !numPages) return;
    
    // Update progress when scrolling through document
    const handleScroll = () => {
      if (pdfContainerRef.current) {
        const container = pdfContainerRef.current;
        const scrollPosition = container.scrollTop;
        const scrollHeight = container.scrollHeight - container.clientHeight;
        
        if (scrollHeight > 0) {
          const newProgress = Math.min(scrollPosition / scrollHeight, 1);
          setProgress(newProgress);
          
          // Check for completion (90% or more)
          if (newProgress >= 0.9 && !viewTrackedRef.current) {
            trackEngagement('completion');
            viewTrackedRef.current = true;
          }
        }
      }
    };
    
    // Add scroll listener
    const container = pdfContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll);
    }
    
    // Cleanup
    return () => {
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
    };
  }, [noteId, numPages]);

  // Return PDF content directly since we only use PDFs
  return renderPdfContent();
};

export default PDFViewer;