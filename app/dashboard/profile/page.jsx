import React from 'react';
import Head from 'next/head';
import Profile from '../../../components/dashboard/Profile';
import { getServerUser } from '@/lib/auth';

const ProfilePage = async () => {
  try {
    // Fetch user directly on the server
    const { user } = await getServerUser();

    // If no user is found, redirect or show a fallback (optional)
    if (!user) {
      return (
        <>
          <Head>
            <title>Profile | MyNotes</title>
            <meta name="description" content="Login to access your profile" />
          </Head>
          <div style={{ padding: '2rem', textAlign: 'center' }}>
            <h2>You must be logged in to view this page.</h2>
            <a href="/auth/login" style={{ color: '#0070f3' }}>
              Go to Login
            </a>
          </div>
        </>
      );
    }

    // Normalize tier from all possible sources
    const userTier =
      user?.Tier?.name ||
      user?.tier?.name ||
      user?.tier_id ||
      user?.userTier ||
      user?.tier ||
      'Free';

    return (
      <>
        <Head>
          <title>My Profile | MyNotes</title>
          <meta
            name="description"
            content="Manage your MyNotes profile and account settings"
          />
        </Head>

        {/* Pass user data to Profile component (SSR) */}
        <Profile user={user} userTier={userTier} />
      </>
    );
  } catch (error) {
    console.error('Error loading ProfilePage:', error);
    return (
      <div style={{ padding: '2rem', textAlign: 'center', color: 'red' }}>
        <h2>Something went wrong loading your profile.</h2>
      </div>
    );
  }
};

export default ProfilePage;
