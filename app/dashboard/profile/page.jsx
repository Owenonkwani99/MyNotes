import React from 'react';
import Head from 'next/head';
import Profile from '../../../components/dashboard/Profile';
import { getServerUser } from '@/lib/auth';

const ProfilePage = async () => {
  try {
    const { user } = await getServerUser();

    if (!user) {
      return (
        <>
          <Head>
            <title>Profile | MyNotes</title>
            <meta name="description" content="View and manage your MyNotes profile" />
          </Head>
          <div className="flex items-center justify-center h-64">
            <p className="text-gray-500 text-lg">Loading profile...</p>
          </div>
        </>
      );
    }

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
          <meta name="description" content="Manage your MyNotes profile and account settings" />
        </Head>
        <Profile userTier={userTier} user={user} />
      </>
    );
  } catch (error) {
    console.error('Error loading user:', error);
    return (
      <>
        <Head>
          <title>Error | MyNotes</title>
        </Head>
        <div className="flex items-center justify-center h-64">
          <p className="text-red-500 text-lg">
            Failed to load profile. Please try again later.
          </p>
        </div>
      </>
    );
  }
};

export default ProfilePage;
