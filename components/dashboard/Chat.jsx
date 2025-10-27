"use client";

import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import styles from '@/assets/styles/dashboard/chat.module.css';
import { formatLocalDate } from '../../utils/dateUtils';

// Dynamically import MathJax to avoid SSR issues
const MathJaxContext = dynamic(
  () => import('better-react-mathjax').then(mod => mod.MathJaxContext),
  { ssr: false }
);
const MathJax = dynamic(
  () => import('better-react-mathjax').then(mod => mod.MathJax),
  { ssr: false }
);


// Material UI Icons
import SendIcon from '@mui/icons-material/Send';
import HistoryIcon from '@mui/icons-material/History';
import CloseIcon from '@mui/icons-material/Close';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import SchoolIcon from '@mui/icons-material/School';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import AttachFileIcon from '@mui/icons-material/AttachFile';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TextSnippetIcon from '@mui/icons-material/TextSnippet';
import DescriptionIcon from '@mui/icons-material/Description';

const Chat = ({ initialChatId, noteContext, pendingDocument }) => {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedChat, setSelectedChat] = useState(initialChatId);
  const [chatHistory, setChatHistory] = useState([]);
  const [showChatList, setShowChatList] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [usageStats, setUsageStats] = useState({
    used: 0,
    limit: 100,
    percentage: 0
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisSample, setAnalysisSample] = useState('');
  const [documentPreview, setDocumentPreview] = useState(null);
  const [documentDownloaded, setDocumentDownloaded] = useState(!pendingDocument);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadFile, setUploadFile] = useState(null);
  const [uploadError, setUploadError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [tierLimits, setTierLimits] = useState(null);
  
  const messagesEndRef = useRef(null);
  const chatInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // MathJax configuration
  const mathJaxConfig = {
    loader: { load: ["[tex]/html", "[tex]/mhchem"] },
    tex: {
      packages: { "[+]": ["html", "mhchem"] },
      inlineMath: [
        ["$", "$"],
        ["\\(", "\\)"]
      ],
      displayMath: [
        ["$$", "$$"],
        ["\\[", "\\]"]
      ]
    },
    startup: {
      typeset: false
    }
  };

  // Check authentication when component mounts
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      console.warn('No authentication token found');
      router.push('/auth/login');
    } else {
      console.log('Authentication token found in localStorage');
    }
  }, []);

  // Fetch chat history on component mount
  useEffect(() => {
    if (selectedChat) {
      fetchChat(selectedChat);
    }
    
    fetchChatHistory();
    fetchUsageStats();
    
    // Check if document is already downloaded
    if (pendingDocument && pendingDocument.id) {
      const downloadedDocs = JSON.parse(localStorage.getItem('downloadedDocuments') || '{}');
      setDocumentDownloaded(!!downloadedDocs[pendingDocument.id]);
    }
  }, [selectedChat, pendingDocument]);

  // Scroll to bottom on new message
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Focus input when chat changes
  useEffect(() => {
    if (chatInputRef.current && documentDownloaded) {
      chatInputRef.current.focus();
    }
  }, [selectedChat, documentDownloaded]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return {
      Authorization: `Bearer ${token}`
    };
  };

  // Fetch chat history
  const fetchChatHistory = async () => {
    try {
      const response = await axios.get('/api/chat/history', {
        headers: getAuthHeaders()
      });
      
      // Check the structure of the response
      if (Array.isArray(response.data)) {
        // API returns array directly
        setChatHistory(response.data);
      } else if (response.data && Array.isArray(response.data.chats)) {
        // API returns object with chats property
        setChatHistory(response.data.chats);
      } else {
        console.warn('Unexpected chat history response format:', response.data);
        setChatHistory([]);
      }
    } catch (error) {
      console.error('Error fetching chat history:', error);
      setChatHistory([]);
      
      if (error.response?.status === 401) {
        router.push('/auth/login');
      }
    }
  };

  // Fetch usage statistics
  const fetchUsageStats = async () => {
    try {
      // Get both usage stats and limits in one go to ensure they're in sync
      const limitsResponse = await axios.get('/api/chat/limits', {
        headers: getAuthHeaders()
      });
      
      // Extract the tier info and limits from the response
      const { tier, limits } = limitsResponse.data;
      
      // Set the tier limits state
      setTierLimits(limits);
      
      // Set usage stats based on the limits response
      setUsageStats({
        used: limits.currentMessagesThisMonth,
        limit: limits.maxMessagesPerMonth,
        percentage: (limits.currentMessagesThisMonth / limits.maxMessagesPerMonth) * 100
      });
      
      console.log("Fetched tier limits:", tier, limits);
      
    } catch (error) {
      console.error('Error fetching usage stats:', error);
      
      // Use tier-based fallback values instead of hardcoded 20
      const fallbackLimit = user?.tier?.name === 'A Student' ? 100 :
                           user?.tier?.name === 'B Student' ? 50 : 20;
      
      setUsageStats({
        used: 0,
        limit: fallbackLimit,
        percentage: 0
      });
      
      // Also set fallback tier limits
      setTierLimits({
        currentDocumentUploads: 0,
        maxDocumentUploads: user?.tier?.name === 'A Student' ? 30 :
                             user?.tier?.name === 'B Student' ? 10 : 5,
        maxMessagesPerMonth: fallbackLimit,
        currentMessagesThisMonth: 0
      });
    }
  };

  // Fetch a specific chat
  const fetchChat = async (chatId) => {
    try {
      setIsLoading(true);
      
      const response = await axios.get(`/api/chat/${chatId}`, {
        headers: getAuthHeaders()
      });
      
      // Check if we have messages and set them
      if (response.data && response.data.messages) {
        setMessages(response.data.messages);
      } else {
        // If no messages array in response, likely a different API format
        console.warn('Chat response structure may be incorrect:', response.data);
        setMessages([]);
      }
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching chat:', error);
      setIsLoading(false);
      
      if (error.response?.status === 401) {
        router.push('/auth/login');
      } else if (error.response?.status === 404) {
        // Chat not found - create a new one
        createNewChat();
      }
    }
  };

  // Create a new chat
  const createNewChat = () => {
    setMessages([]);
    setSelectedChat(null);
    setShowChatList(false);
  };

  // Load an existing chat
  const loadChat = (chatId) => {
    setSelectedChat(chatId);
    setShowChatList(false);
  };

  // Delete a chat
  const deleteChat = async (chatId, e) => {
    e.stopPropagation();
    
    if (!confirm('Are you sure you want to delete this chat?')) {
      return;
    }
    
    try {
      await axios.delete(`/api/chat/${chatId}`, {
        headers: getAuthHeaders()
      });
      
      // Update chat history
      setChatHistory(prev => prev.filter(chat => chat.id !== chatId));
      
      // If the deleted chat was selected, create a new one
      if (selectedChat === chatId) {
        createNewChat();
      }
    } catch (error) {
      console.error('Error deleting chat:', error);
      
      if (error.response?.status === 401) {
        router.push('/auth/login');
      }
    }
  };

  // Clear the current chat messages
  const clearChat = () => {
    if (!confirm('Are you sure you want to clear this chat?')) {
      return;
    }
    
    setMessages([]);
    setShowMenu(false);
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;
    
    const userMessage = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    
    try {
      const response = await axios.post('/api/chat', {
        message: userMessage.content,
        chatId: selectedChat
      }, {
        headers: getAuthHeaders()
      });
      
      setMessages(prev => [...prev, { role: 'assistant', content: response.data.message }]);
      
      if (response.data.chatId) {
        setSelectedChat(response.data.chatId);
      }
      
      fetchUsageStats();
      fetchChatHistory();
    } catch (error) {
      console.error('Error sending message:', error);
      
      let errorMessage = 'Sorry, I encountered an error. Please try again.';
      
      if (error.response?.status === 401) {
        errorMessage = 'Your session has expired. Please log in again.';
        router.push('/auth/login');
      } else if (error.response?.status === 403) {
        errorMessage = 'You have reached your chat limit for the current month.';
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: errorMessage
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Render individual messages
  const renderMessage = (message, index) => {
    const isUser = message.role === 'user';
    
    return (
      <div 
        key={index} 
        className={`${styles.message} ${isUser ? styles.userMessage : styles.aiMessage}`}
      >
        <div className={styles.messageContent}>
          {!isUser && <AutoAwesomeIcon className={styles.aiIcon} />}
          <div className={styles.messageText}>
            {isUser ? message.content : formatResponse(message.content)}
          </div>
        </div>
      </div>
    );
  };

  // Clean formatted text for display
  const cleanFormattedText = (content) => {
    // Keeping the existing conversion logic
    const cleanedText = content
      .replace(/## 📝 /g, '**')
      .replace(/## 🔍 /g, '**')
      .replace(/## 🔢 /g, '**')
      .replace(/## 📋 /g, '**')
      .replace(/## 💡 /g, '**')
      .replace(/## ⚠️ /g, '**')
      .replace(/## 🧠 /g, '**')
      .replace(/## 📚 /g, '**')
      .replace(/## 📊 /g, '**')
      .replace(/##\s+([^#\n]+)/g, '**$1**')
      .replace(/###\s+([^#\n]+)/g, '**$1**');
    
    // Convert **TEXT** to <strong>TEXT</strong> for proper bold rendering
    const boldedText = cleanedText.replace(/\*\*([^*]+)\*\*/g, '<strong class="section-header">$1</strong>');
    
    // Ensure h-parameters are properly formatted for LaTeX
    const enhancedText = boldedText
      // Format h-parameters with subscripts if not already in LaTeX
      .replace(/\b(h[iofr]e)\b(?!\$)/g, '$h_{$1}$')
      .replace(/h_\{hie\}/g, 'h_{ie}')
      .replace(/h_\{hfe\}/g, 'h_{fe}')
      .replace(/h_\{hoe\}/g, 'h_{oe}')
      .replace(/h_\{hre\}/g, 'h_{re}')
      
      // Format units if not already in LaTeX
      .replace(/(\d+)\s*(k(?:Ω|Ohm))/g, '$1 $\\text{k}\\Omega$')
      .replace(/(\d+)\s*(mA)/g, '$1 $\\text{mA}$')
      .replace(/(\d+)\s*(V)/g, '$1 $\\text{V}$')
      
      // Fix common circuit variables if not in LaTeX
      .replace(/\b(R[LS]|V[CC]|I[C])\b(?!\$)/g, '$$$1$')
      
      // Format common fractions (if not already in LaTeX)
      .replace(/(\d+)\s*\/\s*(\d+)(?!\$)/g, '$\\frac{$1}{$2}$');
    
    return enhancedText;
  };
  
  // Helper function to extract tables from content
  const extractTables = (content) => {
    const tableRegex = /(\|.*\|[\s\S]*?\|.*\|)/g;
    const tables = content.match(tableRegex);
    
    if (!tables) return '';
    
    return tables.join('\n\n');
  };
  
  // Update the helper functions to match the new format without ## markers
  const renderSummary = (content) => {
    const summaryMatch = content.match(/<strong class="section-header">SUMMARY<\/strong>([\s\S]*?)(?=<strong class="section-header">|$)/i);
    const summary = summaryMatch ? summaryMatch[1].trim() : '';
    
    if (!summary) return null;
    
    return (
      <div className={styles.solutionHeader}>
        <h3>Problem Summary</h3>
        <div className={styles.summaryContent}>
            <MathJax>{summary}</MathJax>
        </div>
      </div>
    );
  };

  // Update the render calculations function to better handle h-parameters
  const renderCalculations = (content) => {
    // Try different section names
    let calculationsMatch = content.match(/\*\*STEP-BY-STEP (?:PROCESS|CALCULATIONS)\*\*([\s\S]*?)(?=\*\*|$)/i);
    let calculations = calculationsMatch ? calculationsMatch[1].trim() : '';
    
    if (!calculations) {
      // Try alternate section names
      calculationsMatch = content.match(/\*\*SYSTEMATIC CALCULATIONS\*\*([\s\S]*?)(?=\*\*|$)/i);
      calculations = calculationsMatch ? calculationsMatch[1].trim() : '';
    }
    
    if (!calculations) {
      // Try another alternate section name
      calculationsMatch = content.match(/\*\*CALCULATIONS\*\*([\s\S]*?)(?=\*\*|$)/i);
      calculations = calculationsMatch ? calculationsMatch[1].trim() : '';
    }
    
    if (!calculations) return null;
    
    // Split by numerical or alphabetical headers (1., 2., i., etc.)
    const steps = calculations.split(/\*\*\d+\.\s*|\*\*[ivxlc]+\.\s*|\d+\.\s*|[ivxlc]+\.\s*/i)
      .filter(s => s.trim());
    
    if (steps.length === 0) return null;
    
    // Check for tables
    const hasTables = calculations.includes('|') && calculations.includes('--');
    
    return (
      <div className={styles.calculationsSection}>
        <h4>Solutions</h4>
        {steps.map((step, idx) => {
          const lines = step.trim().split('\n').filter(l => l.trim());
          const label = lines[0] ? lines[0].replace(/\*\*/g, '').trim() : `Step ${idx+1}`;
          
          // Find the equation lines (those with $$)
          const equationLines = lines.filter(l => l.includes('$$') || l.includes('$'));
          
          // Look for the result line (usually a line with =)
          const resultLine = lines.find(l => l.includes('=') && !l.includes('$$'));
          
          return (
            <div key={idx} className={styles.calculationStep}>
              <div className={styles.stepLabel}>{`${idx+1}. ${label}`}</div>
              {equationLines.map((eq, eqIdx) => (
                <div key={eqIdx} className={styles.stepFormula}>
                  <MathJax>{eq}</MathJax>
                </div>
              ))}
              {resultLine && (
                <div className={styles.stepResult}>
                  <MathJax>{resultLine}</MathJax>
                </div>
              )}
            </div>
          );
        })}
        
        {/* Render any tables if present */}
        {hasTables && (
          <div className={styles.tableContainer}>
            <MathJax>{extractTables(calculations)}</MathJax>
          </div>
        )}
      </div>
    );
  };

  // Also implement renderInsights function to handle h-parameters better
  const renderInsights = (content) => {
    // First try KEY INSIGHTS section
    const insightsMatch = content.match(/\*\*KEY INSIGHTS\*\*([\s\S]*?)(?=\*\*|$)/i);
    let insights = insightsMatch ? insightsMatch[1].trim() : '';
    
    // If not found, try VERIFIED RESULTS section as an alternative
    if (!insights) {
      const verifiedMatch = content.match(/\*\*VERIFIED RESULTS\*\*([\s\S]*?)(?=\*\*|$)/i);
      insights = verifiedMatch ? verifiedMatch[1].trim() : '';
    }
    
    // If still not found, try CALCULATION RESULTS section as another alternative
    if (!insights) {
      const calcMatch = content.match(/\*\*CALCULATION RESULTS\*\*([\s\S]*?)(?=\*\*|$)/i);
      insights = calcMatch ? calcMatch[1].trim() : '';
    }
    
    if (!insights) return null;
    
    // Extract bullet points
    const points = insights.split('\n')
      .filter(line => line.startsWith('-') || line.match(/^[\d]+\./) || line.match(/^[ivxlc]+\./i))
      .map(line => line.replace(/^-\s*|^[\d]+\.\s*|^[ivxlc]+\.\s*/i, '').trim());
    
    if (points.length === 0) {
      // If no bullet points, try to render as paragraphs
      const paragraphs = insights.split('\n\n')
        .filter(p => p.trim());
      
      if (paragraphs.length > 0) {
        return (
          <div className={styles.insightsSection}>
            <h4>Key Results</h4>
            {paragraphs.map((para, idx) => (
              <p key={idx}><MathJax>{para}</MathJax></p>
            ))}
          </div>
        );
      }
      
      return null;
    }
    
    return (
      <div className={styles.insightsSection}>
        <h4>Key Insights</h4>
        <ul>
          {points.map((point, idx) => (
            <li key={idx}><MathJax>{point}</MathJax></li>
          ))}
        </ul>
      </div>
    );
  };

  // Define renderMisconceptions function
  const renderMisconceptions = (content) => {
    const match = content.match(/\*\*COMMON MISCONCEPTIONS\*\*([\s\S]*?)(?=\*\*|$)/i);
    const misconceptions = match ? match[1].trim() : '';
    
    if (!misconceptions) return null;
    
    // Extract bullet points
    const points = misconceptions.split('\n')
      .filter(line => line.trim().startsWith('-'))
      .map(line => line.replace(/^-\s*/, '').trim());
    
    if (points.length === 0) return null;
    
    return (
      <div className={styles.insightsSection}>
        <h4>Common Misconceptions</h4>
        <ul>
          {points.map((point, idx) => (
            <li key={idx}><MathJax>{point}</MathJax></li>
          ))}
        </ul>
      </div>
    );
  };

  // Define renderStudyStrategies function
  const renderStudyStrategies = (content) => {
    const match = content.match(/\*\*STUDY STRATEGIES\*\*([\s\S]*?)(?=\*\*|$)/i);
    const strategies = match ? match[1].trim() : '';
    
    if (!strategies) return null;
    
    // Extract numbered or bullet points
    const points = strategies.split('\n')
      .filter(line => line.trim().match(/^(\d+\.|-)\s+/))
      .map(line => line.replace(/^(\d+\.|-)\s+/, '').trim());
    
    if (points.length === 0) return null;
    
    return (
      <div className={styles.insightsSection}>
        <h4>Study Strategies</h4>
        <ul>
          {points.map((point, idx) => (
            <li key={idx}><MathJax>{point}</MathJax></li>
          ))}
        </ul>
      </div>
    );
  };

  // Update the formatResponse function
  const formatResponse = (content) => {
    // Clean the content first
    const cleanedContent = cleanFormattedText(content);
    
    // Prevent hydration mismatch by checking if we're on the client
    const isClient = typeof window !== 'undefined';
    
    // Check if this is a calculation/math response
    if (cleanedContent.includes('<strong class="section-header">SUMMARY</strong>') && 
        (cleanedContent.includes('<strong class="section-header">STEP-BY-STEP</strong>') || 
         cleanedContent.includes('<strong class="section-header">CALCULATION</strong>'))) {
      return isClient ? (
        <MathJaxContext config={mathJaxConfig}>
          <div className={styles.mathSolution}>
            {renderSummary(cleanedContent)}
            {renderParameters(cleanedContent)}
            {renderCalculations(cleanedContent)}
            {renderInsights(cleanedContent)}
            {renderMisconceptions(cleanedContent)}
            {renderStudyStrategies(cleanedContent)}
          </div>
        </MathJaxContext>
      ) : (
        <div className={styles.mathSolution}>Loading content...</div>
      );
    }
    
    // Check if content contains math expressions but isn't a full calculation problem
    if (cleanedContent.includes('$') || cleanedContent.includes('\\(') || cleanedContent.includes('\\[')) {
      return isClient ? (
        <MathJaxContext config={mathJaxConfig}>
          <div dangerouslySetInnerHTML={{ __html: cleanedContent }}></div>
        </MathJaxContext>
      ) : (
        <div>Loading math content...</div>
      );
    }
    
    // Return regular content if not math/calculation
    return <div dangerouslySetInnerHTML={{ __html: cleanedContent }}></div>;
  };

  // Define the renderParameters function
  const renderParameters = (content) => {
    const paramsMatch = content.match(/\*\*DETAILED EXPLANATION\*\*([\s\S]*?)(?=\*\*|$)/i);
    const params = paramsMatch ? paramsMatch[1].trim() : '';
    
    if (!params) {
      // Try alternate section names for parameters
      const circuitParamsMatch = content.match(/\*\*CIRCUIT PARAMETERS\*\*([\s\S]*?)(?=\*\*|$)/i);
      const circuitParams = circuitParamsMatch ? circuitParamsMatch[1].trim() : '';
      
      if (!circuitParams) return null;
      
      // Extract parameter lines (lines with = or : or $)
      const paramLines = circuitParams.split('\n')
        .filter(line => line.includes('=') || line.includes(':') || line.match(/\$[^$]+\$/) || line.startsWith('-'))
        .map(line => line.replace(/^-\s*/, '').trim());
      
      if (paramLines.length === 0) return null;
      
      return (
        <div className={styles.parametersSection}>
          <h4>Given Parameters</h4>
          <div className={styles.parametersList}>
            {paramLines.map((param, idx) => (
              <div key={idx} className={styles.parameterItem}>
                <MathJax>{param}</MathJax>
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    // Original parameter extraction logic
    const paramLines = params.split('\n')
      .filter(line => line.includes('=') || line.includes(':') || line.match(/\$[^$]+\$/))
      .map(line => line.replace(/^-\s*/, '').trim());
    
    if (paramLines.length === 0) return null;
    
    return (
      <div className={styles.parametersSection}>
        <h4>Given Parameters</h4>
        <div className={styles.parametersList}>
          {paramLines.map((param, idx) => (
            <div key={idx} className={styles.parameterItem}>
              <MathJax>{param}</MathJax>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // Add a helper function to get the document icon (similar to Notes.jsx)
  const getDocumentIcon = (type) => {
    switch (type) {
      case 'pdf':
        return <PictureAsPdfIcon />;
      case 'text':
        return <TextSnippetIcon />;
      default:
        return <DescriptionIcon />;
    }
  };

  // Create a document preview component styled like Notes.jsx
  const renderDocumentPreview = () => {
    if (!documentPreview) return null;
    
    return (
      <div className={styles.documentPreviewContainer}>
        <div className={styles.documentPreview}>
          <div className={`${styles.documentIcon} ${styles[documentPreview.type || 'default']}`}>
            {getDocumentIcon(documentPreview.type)}
          </div>
          
          <div className={styles.documentInfo}>
            <h4>{documentPreview.title || 'Document'}</h4>
            {documentPreview.courseCode && (
              <div className={styles.courseCode}>{documentPreview.courseCode}</div>
            )}
            <div className={styles.category}>{documentPreview.category || 'General'}</div>
          </div>
        </div>
        
        {/* Analysis progress bar */}
        {isAnalyzing && (
          <div className={styles.analysisProgress}>
            <div className={styles.analysisProgressBar}>
              <div 
                className={styles.analysisProgressFill} 
                style={{ width: `${analysisProgress}%` }}
              ></div>
            </div>
            <div className={styles.analysisProgressLabel}>
              {analysisSample || 'Analyzing...'}
            </div>
            
            {/* OCR badge for scanned documents */}
            {documentPreview.isScanned && (
              <div className={styles.ocrBadge}>
                OCR Processing
                <div className={styles.ocrPulse}></div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // Add a function to handle document download
  const handleDocumentDownload = async () => {
    if (!pendingDocument || !pendingDocument.fileUrl) return;
    
    try {
      setIsLoading(true);
      
      // Fetch the document
      const response = await fetch(pendingDocument.fileUrl);
      const blob = await response.blob();
      
      // Create download link
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = pendingDocument.title || 'document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(link.href);
      
      // Mark document as downloaded
      const downloadedDocs = JSON.parse(localStorage.getItem('downloadedDocuments') || '{}');
      downloadedDocs[pendingDocument.id] = true;
      localStorage.setItem('downloadedDocuments', JSON.stringify(downloadedDocs));
      
      // Update state
      setDocumentDownloaded(true);
      
      // Auto-generate first message after successful download
      const initialMessage = `I'd like to study this ${pendingDocument.category} note: "${pendingDocument.title}" (${pendingDocument.courseCode}). Can you analyze this and help me understand it better?`;
      
      // Set the input field to this message
      setInput(initialMessage);
      
      // Auto-submit this message
      handleStudyWithContext(initialMessage, pendingDocument);
    } catch (error) {
      console.error('Error downloading document:', error);
      alert('Failed to download document. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Add a UI element to show when document needs to be downloaded
  const renderDocumentDownloadPrompt = () => {
    if (!documentDownloaded && pendingDocument) {
      return (
        <div className={styles.downloadPrompt}>
          <div className={styles.downloadPromptContent}>
            <h3>Download Required</h3>
            <p>To study with MyComrade, you need to download this document first.</p>
            <button 
              onClick={handleDocumentDownload} 
              className={styles.downloadButton}
              disabled={isLoading}
            >
              {isLoading ? 'Downloading...' : 'Download Document'}
            </button>
          </div>
        </div>
      );
    }
    return null;
  };

  // Add a function to handle file selection
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    // Check file size (limit to 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError('File size exceeds 10MB limit');
      return;
    }
    
    // Check file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      setUploadError('File type not supported. Please upload PDF, JPEG, PNG, or DOC files.');
      return;
    }
    
    setUploadFile(file);
    setUploadError(null);
  };

  // Add a function to upload file
  const handleFileUpload = async () => {
    if (!uploadFile) return;
    
    setIsUploading(true);
    setUploadProgress(0);
    
    try {
      // Step 1: Get presigned URL from our API
      const presignResponse = await axios.post('/api/chat/presign', 
        {
          filename: uploadFile.name,
          contentType: uploadFile.type,
          fileSize: uploadFile.size,
          chatId: selectedChat || 'new',
        },
        {
          headers: getAuthHeaders(),
        }
      );
      
      const presignData = presignResponse.data;
      setUploadProgress(30);

      // Step 2: Upload file directly to R2 using presigned URL
      const uploadResponse = await fetch(presignData.presignedUrl, {
        method: 'PUT',
        body: uploadFile,
        headers: {
          'Content-Type': uploadFile.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Error uploading file to storage');
      }
      
      setUploadProgress(70);

      // Step 3: Save metadata to database
      const metadataResponse = await axios.post('/api/chat/save-metadata',
        {
          filename: uploadFile.name,
          fileUrl: presignData.publicUrl,
          fileKey: presignData.fileKey,
          chatId: presignData.chatId,
        },
        {
          headers: getAuthHeaders(),
        }
      );
      
      // Handle successful upload
      const documentData = metadataResponse.data;
      
      // If this is a new chat, set the selected chat
      if (!selectedChat && documentData.chatId) {
        setSelectedChat(documentData.chatId);
      }
      
      setUploadProgress(100);
      
      // Close modal and reset state
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadProgress(0);
      
      // If we received the document content, immediately analyze it
      if (documentData.documentContext) {
        const initialMessage = `I've uploaded a document called "${documentData.fileName}". Can you analyze this and provide the appropriate response?`;
        handleStudyWithContext(initialMessage, documentData.documentContext);
      }
      
      // Refresh chat history
      fetchChatHistory();
      
    } catch (error) {
      console.error('Error uploading file:', error);
      
      // Handle different error types
      if (error.response?.status === 403) {
        setUploadError('You have reached your upload limit for your current tier.');
      } else if (error.response?.data?.error) {
        setUploadError(error.response.data.error);
      } else {
        setUploadError('Failed to upload file. Please try again later.');
      }
      
    } finally {
      setIsUploading(false);
    }
  };

  // Add a component to render the upload modal
  const renderUploadModal = () => {
    if (!showUploadModal) return null;
    
    return (
      <div className={styles.modalOverlay}>
        <div className={styles.uploadModal}>
          <div className={styles.modalHeader}>
            <h3>Upload Document</h3>
            <button 
              className={styles.closeButton} 
              onClick={() => {
                setShowUploadModal(false);
                setUploadFile(null);
                setUploadError(null);
              }}
            >
              <CloseIcon />
            </button>
          </div>
          
          <div className={styles.modalContent}>
            {!uploadFile ? (
              <div className={styles.dropZone} onClick={() => fileInputRef.current?.click()}>
                <CloudUploadIcon className={styles.uploadIcon} />
                <p>Click to select or drag a file here</p>
                <span className={styles.supportedFormats}>
                  Supported formats: PDF, JPEG, PNG, DOC (max 10MB)
                </span>
                <input 
                  type="file"
                  ref={fileInputRef}
                  className={styles.fileInput}
                  onChange={handleFileSelect}
                  accept=".pdf,.jpeg,.jpg,.png,.doc,.docx"
                />
              </div>
            ) : (
              <div className={styles.selectedFile}>
                <div className={styles.filePreview}>
                  <InsertDriveFileIcon className={styles.fileIcon} />
                  <div className={styles.fileDetails}>
                    <p className={styles.fileName}>{uploadFile.name}</p>
                    <p className={styles.fileSize}>{(uploadFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  </div>
                  <button 
                    className={styles.removeFileButton}
                    onClick={() => setUploadFile(null)}
                  >
                    <CloseIcon />
                  </button>
                </div>
              </div>
            )}
            
            {uploadError && (
              <div className={styles.uploadError}>
                {uploadError}
              </div>
            )}
            
            {isUploading && (
              <div className={styles.uploadProgressContainer}>
                <div className={styles.uploadProgressBar}>
                  <div 
                    className={styles.uploadProgressFill}
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className={styles.uploadProgressText}>{uploadProgress}% uploaded</p>
              </div>
            )}
            
            {tierLimits && (
              <div className={styles.uploadLimits}>
                <p>
                  Document uploads: {tierLimits.currentDocumentUploads || 0} / {tierLimits.maxDocumentUploads || 5}
                </p>
              </div>
            )}
          </div>
          
          <div className={styles.modalActions}>
            <button 
              className={styles.cancelButton}
              onClick={() => {
                setShowUploadModal(false);
                setUploadFile(null);
              }}
            >
              Cancel
            </button>
            <button 
              className={styles.uploadButton}
              disabled={!uploadFile || isUploading}
              onClick={handleFileUpload}
            >
              {isUploading ? 'Uploading...' : 'Upload Document'}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Add a function to handle study with context
  const handleStudyWithContext = async (message, context) => {
    if (!message.trim()) return;
    
    const userMessage = { role: 'user', content: message };
    setMessages([userMessage]);
    setInput('');
    setIsLoading(true);
    setIsAnalyzing(true);
    setAnalysisProgress(10); // Start progress
    
    // Generate document preview data
    if (context.fileUrl) {
      const fileType = context.fileType || 
                      (context.fileUrl.endsWith('.pdf') ? 'pdf' : 'text');
      
      setDocumentPreview({
        type: fileType,
        title: context.title || 'Document',
        courseCode: context.courseCode || '',
        category: context.category || 'General',
        id: context.id
      });
      
      // Simulate analysis progress
      const progressInterval = setInterval(() => {
        setAnalysisProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 700);
    }
    
    try {
      let enhancedContext = {...context};
      
      if (context.fileType === 'pdf' || context.fileUrl?.endsWith('.pdf')) {
        enhancedContext.isPdf = true;
      }
      
      setAnalysisProgress(30); // Update progress
      
      // Progress indicator text
      setAnalysisSample('Attempting to extract document content...');
      setTimeout(() => {
        if (isAnalyzing) setAnalysisSample('Processing document structure...');
      }, 2000);
      setTimeout(() => {
        if (isAnalyzing) setAnalysisSample('This may be a scanned document. Analyzing format...');
      }, 5000);
      
      const response = await axios.post('/api/chat', {
        message,
        noteContext: enhancedContext,
        chatId: null
      }, {
        headers: getAuthHeaders()
      });
      
      setAnalysisProgress(100); // Complete progress
      setAnalysisSample('Generating response...');
      
      // Check if the document was scanned
      if (response.data.documentAnalysis?.isScanned) {
        setDocumentPreview(prev => ({
          ...prev,
          isScanned: true
        }));
        setAnalysisSample('Performing OCR on scanned document...');
      }
      
      // Short delay to show 100% completion
      setTimeout(() => {
        setMessages(prev => [...prev, { role: 'assistant', content: response.data.message }]);
        
        if (response.data.chatId) {
          setSelectedChat(response.data.chatId);
        }
        
        fetchUsageStats();
        fetchChatHistory();
        
        setIsLoading(false);
        setIsAnalyzing(false);
        setDocumentPreview(null); // Remove preview after completion
      }, 500);
      
    } catch (error) {
      console.error('Error sending message with context:', error);
      let errorMessage = 'Sorry, I encountered an error analyzing the document. Please try again.';
      
      if (error.response?.status === 401) {
        errorMessage = 'Your session has expired. Please log in again.';
        router.push('/auth/login');
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: errorMessage
      }]);
      
      setIsLoading(false);
      setIsAnalyzing(false);
      setAnalysisProgress(0);
      setDocumentPreview(null);
    }
  };

  // Free users are redirected via dashboard layout

  return (
    <div className={styles.chatContainer}>
      <div className={styles.chatSidebar} data-visible={showChatList}>
        <div className={styles.sidebarHeader}>
          <h3>Chat History</h3>
          <button 
            className={styles.closeSidebarButton}
            onClick={() => setShowChatList(false)}
          >
            <CloseIcon />
          </button>
        </div>
        <button 
          className={styles.newChatButton}
          onClick={createNewChat}
        >
          New Chat
        </button>
        <div className={styles.chatList}>
          {(!chatHistory || chatHistory.length === 0) ? (
            <div className={styles.noChatHistory}>
              <p>No chat history yet</p>
            </div>
          ) : (
            chatHistory.map(chat => (
              <div 
                key={chat.id} 
                className={`${styles.chatItem} ${selectedChat === chat.id ? styles.active : ''}`}
                onClick={() => loadChat(chat.id)}
              >
                <div className={styles.chatItemContent}>
                  <div className={styles.chatItemTitle}>
                    {chat.title || (
                        `Chat ${formatLocalDate(chat.createdAt, {}, chat.id)}`
                    )}
                  </div>
                </div>
                <button 
                  className={styles.deleteChatButton}
                  onClick={(e) => deleteChat(chat.id, e)}
                >
                  <DeleteOutlineIcon />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      
      <div className={styles.chatMain}>
        <div className={styles.chatHeader}>
          <button 
            className={styles.historyButton}
            onClick={() => setShowChatList(!showChatList)}
          >
            <HistoryIcon />
          </button>
          <h2>MyComrade</h2>
          
          {noteContext && (
            <div className={styles.studyContext}>
              <SchoolIcon />
              <span>Studying: {noteContext.title} ({noteContext.courseCode})</span>
            </div>
          )}
          <div className={styles.menuContainer}>
            <button 
              className={styles.menuButton}
              onClick={() => setShowMenu(!showMenu)}
            >
              <MoreVertIcon />
            </button>
            {showMenu && (
              <div className={styles.menuDropdown}>
                <button onClick={clearChat}>
                  <DeleteOutlineIcon /> Clear Chat
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className={styles.usageStats}>
          <div className={styles.usageInfo}>
            <span>
              {usageStats.used} / {usageStats.limit} messages used this month
            </span>
            <InfoOutlinedIcon className={styles.infoIcon} />
          </div>
          <div className={styles.usageBar}>
            <div 
              className={styles.usageProgress} 
              style={{ width: `${Math.min(usageStats.percentage || 0, 100)}%` }}
            ></div>
          </div>
        </div>
        
        <div className={styles.chatMessages}>
          {!documentDownloaded ? (
            renderDocumentDownloadPrompt()
          ) : messages.length === 0 ? (
            <div className={styles.emptyChat}>
              <AutoAwesomeIcon className={styles.emptyChatIcon} />
              <h3>How can I help you today?</h3>
              <p>Ask me anything about your studies!</p>
            </div>
          ) : (
            messages.map((message, index) => renderMessage(message, index))
          )}
          {isLoading && documentDownloaded && (
            <div className={styles.loadingContainer}>
              {/* Display document preview above loading indicators */}
              {isAnalyzing && renderDocumentPreview()}
              
            <div className={styles.loadingIndicator}>
              <div className={styles.typingDot}></div>
              <div className={styles.typingDot}></div>
              <div className={styles.typingDot}></div>
              </div>
              {isAnalyzing && !documentPreview && (
                <div className={styles.analysisIndicator}>
                  <AutoAwesomeIcon className={styles.analysisIcon} />
                  <span>Analyzing document...</span>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
        
        <form onSubmit={handleSubmit} className={styles.chatInputForm}>
          {renderUploadModal()}
          <button
            type="button"
            onClick={() => setShowUploadModal(true)}
            className={styles.attachButton}
            disabled={isLoading || !documentDownloaded}
            title="Upload document"
          >
            <AttachFileIcon />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={!documentDownloaded ? "Download the document to start chatting..." : "Type your message here..."}
            disabled={isLoading || !documentDownloaded}
            ref={chatInputRef}
            className={styles.chatInput}
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim() || !documentDownloaded}
            className={styles.sendButton}
          >
            <SendIcon />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat; 