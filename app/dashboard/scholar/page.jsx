import Head from 'next/head';
import DashLayout from '../layout';
import Scholar from '../../../components/dashboard/Scholar';
import {getServerUser} from '@/lib/auth';

const ScholarPage = async () => {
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
        <title>Scholar Dashboard</title>
        <meta name="description" content="Track your earnings and activity as a Scholar on our platform." />
      </Head>
        <Scholar userTier={userTier} />
    </>
  );
};

export default ScholarPage;
