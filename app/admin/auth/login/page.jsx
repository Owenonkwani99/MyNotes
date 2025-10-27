"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { createClient } from '@/utils/supabase/client';
import styles from '@/assets/styles/admin/login.module.css';
import Head from 'next/head';
import '@fontsource/poppins';

const style = {
  fontFamily: 'Poppins',
};

const supabase = createClient();

const AdminLogin = () => {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Redirect if already logged in as admin
  useEffect(() => {
    if (isAuthenticated && user && ['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      router.push('/admin');
    }
  }, [isAuthenticated, user, router]);


  const handleGoogleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/api/auth/callback`,
      },
    });
  };

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { error: loginError } = await supabase.auth.signInWithPassword({ email, password });
      if (loginError) throw loginError;
      // Wait for AuthContext to update user
      setTimeout(() => setLoading(false), 1000);
    } catch (err) {
      setError(err.message || 'Login failed');
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Admin Login | MyNotes</title>
      </Head>
      <div className={styles.adminLoginContainer} style={style}>
        <div className={styles.loginCard}>
          <div className={styles.logoContainer}>
            <h1>Admin Login</h1>
          </div>
          <form className={styles.loginForm} onSubmit={handlePasswordLogin}>
            {error && <div className={styles.errorMessage}>{error}</div>}
            <div className={styles.inputGroup}>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
            </div>
            <button
              type="submit"
              className={styles.loginButton}
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login as Admin'}
            </button>
            <button
              type="button"
              className={styles.loginButton}
              onClick={handleGoogleLogin}
              style={{ marginTop: '1rem' }}
            >
              Login with Google
            </button>
            <p className={styles.infoText}>
              Only users with ADMIN or SUPER_ADMIN role will be allowed access.
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default AdminLogin;