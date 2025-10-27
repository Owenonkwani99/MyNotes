import React from 'react';
import Head from 'next/head';
import NotesManagement from '@/components/admin/NotesManagement';

const NotesPage = () => {
  return (
    <>
      <Head>
        <title>Notes Management | Admin</title>
        <meta name="description" content="Manage notes on the platform" />
      </Head>
        <NotesManagement />
    </>
  );
};

export default NotesPage;