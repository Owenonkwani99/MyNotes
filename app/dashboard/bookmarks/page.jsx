import React from 'react';
import Bookmarks from '../../components/dashboard/Bookmarks';
import Head from 'next/head';
import { getServerUser } from '@/lib/auth'; 

const BookmarksPage = async () => {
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
        <title>Bookmarks | MyNotes</title>
        <meta name="description" content="Bookmark your favorite notes" />
      </Head>
        <Bookmarks userTier={userTier} />
    </>
  );
};

export default BookmarksPage;
