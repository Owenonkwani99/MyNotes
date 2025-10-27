import React from 'react';
import Profile from '../../../components/dashboard/Profile';
import Head from 'next/head';
import {getServerUser} from '@/lib/auth';

const ProfilePage = async () => {
  const { user } = await getServerUser();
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
        {/* Pass actual user object */}
        <Profile userTier={userTier} user={user} />
    </>
  );
};

export default ProfilePage;
