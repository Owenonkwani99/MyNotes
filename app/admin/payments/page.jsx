import React from 'react';
import Head from 'next/head';
import PaymentsManagement from '@/components/admin/PaymentsManagement';

const PaymentsPage = () => {
  return (
    <>
      <Head>
        <title>Payments Management | Admin</title>
        <meta name="description" content="Manage payments on the platform" />
      </Head>
        <PaymentsManagement />
    </>
  );
};

export default PaymentsPage;