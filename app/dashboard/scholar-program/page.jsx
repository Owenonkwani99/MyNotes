import React from 'react';
import ScholarProgram from '../../components/dashboard/ScholarProgram';
import Head from 'next/head';
import {getServerUser} from '@/lib/auth';

const ScholarProgramPage = async () => {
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
        <title>Scholar Program | MyNotes</title>
        <meta name="description" content="Join the Scholar Program and get access to exclusive features" />
      </Head>
      <ScholarProgram userTier={userTier} />
    </>
  );
};

export default ScholarProgramPage;
