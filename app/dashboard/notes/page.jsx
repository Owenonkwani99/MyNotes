
import React from 'react';
import Notes from '../../../components/dashboard/Notes';
import Head from 'next/head';
import { getServerUser } from '@/lib/auth';

// SSR page: fetch user and tier
export default async function NotesPage() {
  const user = await getServerUser();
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
        <title>My Notes | MyNotes</title>
        <meta name="description" content="Access and manage your notes" />
      </Head>
      <Notes user={user} userTier={userTier} />
    </>
  );
}
