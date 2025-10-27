"use client";
import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [mounted, setMounted] = useState(false);
  
  // Always dark mode, no toggle needed
  const isDarkMode = true;

  // This ensures the component is only rendered after mounting
  // Prevents hydration mismatches
  useEffect(() => {
    let isMounted = true;
    
    if (isMounted) {
      setMounted(true);
    }
    
    return () => {
      isMounted = false;
    };
  }, []);

  // Use a simple approach during server-side rendering
  return (
    <ThemeContext.Provider value={{ isDarkMode, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}