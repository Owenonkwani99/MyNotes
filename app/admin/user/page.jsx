import React from 'react';
import Head from 'next/head';
import UserManagement from '@/components/admin/UserManagement';

const UsersPage = () => {
  return (
    <>
      <Head>
        <title>User Management | Admin</title>
        <meta name="description" content="Manage users on the platform" />
      </Head>
        <UserManagement />
    </>
  );
};

export default UsersPage;