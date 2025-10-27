import axios from 'axios';
import { createClient } from '../utils/supabase/client';


// Helper function to get Supabase access token using modular client
const getSupabaseAccessToken = async () => {
  try {
    const supabase = createClient();
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || null;
  } catch (error) {
    console.error('Error getting Supabase access token:', error);
    return null;
  }
};

const api = axios.create({
  baseURL: '/api'
});

// Request interceptor to add auth token
api.interceptors.request.use(async (config) => {
  if (typeof window !== 'undefined') {
    try {
      const token = await getSupabaseAccessToken();
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error setting authorization header:', error);
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Function to handle auth errors by redirecting to login
const handleAuthError = () => {
  if (typeof window !== 'undefined' && !window.location.pathname.includes('/auth')) {
    window.location.href = '/auth/login';
  }
};

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // If error is 401, redirect to login
    if (error.response?.status === 401) {
      handleAuthError();
    }
    
    // For other errors, just reject the promise
    return Promise.reject(error);
  }
);

export default api;