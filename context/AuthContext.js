"use client";

// Minimal AuthContext for client-side UI state only.
import React, { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '../utils/supabase/client';

const AuthContext = createContext(null);



// Create the client ONCE, outside the component
const supabase = createClient();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let sub;
    (async () => {
      // Get current user (validates session)
      const { data, error } = await supabase.auth.getUser();
      setUser(data?.user ?? null);
      setLoading(false);
      // Subscribe to auth state changes
      const { data: s } = supabase.auth.onAuthStateChange((_, session) => {
        setUser(session?.user ?? null);
      });
      sub = s?.subscription;
    })();
    return () => sub?.unsubscribe?.();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
