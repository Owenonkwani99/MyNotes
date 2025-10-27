import React from 'react';
import Head from 'next/head';
import Settings from '@/components/admin/Settings';

const SettingsPage = () => {
  return (
    <>
      <Head>
        <title>Settings | Admin</title>
        <meta name="description" content="Configure platform settings" />
      </Head>
        <Settings />
    </>
  );
};

export default SettingsPage;