/**
 * Safely format dates to avoid hydration errors
 * 
 * These utility functions help prevent hydration errors by providing
 * consistent date formatting between server and client.
 */

import { format } from 'date-fns';

/**
 * Format a date safely to avoid hydration mismatches
 * 
 * @param {string|Date} date - Date string or Date object to format
 * @param {string} formatStr - Format string for date-fns
 * @param {string} fallback - Fallback string to use during SSR
 * @returns {string} Formatted date string
 */
export const formatSafeDate = (date, formatStr = 'yyyy-MM-dd', fallback = '') => {
  if (typeof window === 'undefined') {
    // During SSR, return the fallback to prevent hydration mismatch
    return fallback;
  }
  
  try {
    if (!date) return fallback;
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return format(dateObj, formatStr);
  } catch (error) {
    console.error('Error formatting date:', error);
    return fallback;
  }
};

/**
 * Format a date with localization options safely to prevent hydration issues
 * 
 * @param {string|Date} date - Date string or Date object
 * @param {Object} options - Localization options for toLocaleDateString
 * @param {string} fallback - Fallback value for SSR
 * @returns {string} Localized date string
 */
export const formatLocalDate = (date, options = {}, fallback = '') => {
  if (typeof window === 'undefined') {
    // During SSR, return the fallback to prevent hydration mismatch
    return fallback;
  }
  
  try {
    if (!date) return fallback;
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return dateObj.toLocaleDateString('en-US', options);
  } catch (error) {
    console.error('Error formatting local date:', error);
    return fallback;
  }
};

/**
 * Get the current year safely for use in footer copyright statements
 * 
 * @param {string} fallback - Fallback year for SSR rendering
 * @returns {string} Current year or fallback
 */
export const getCurrentYear = (fallback = '2025') => {
  if (typeof window === 'undefined') {
    // During SSR, return the fallback year
    return fallback;
  }
  
  return new Date().getFullYear().toString();
};
