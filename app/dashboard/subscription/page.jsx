import Head from 'next/head';
import Subscription from '../../../components/dashboard/Subscription';
import SubscriptionHistory from '../../../components/dashboard/SubscriptionHistory';
import {getServerUser} from '@/lib/auth';

const SubscriptionPage = async () => {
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
        <title>My Subscription | MyNotes</title>
        <meta name="description" content="Manage your MyNotes subscription" />
      </Head>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
            <h1 style={{ marginBottom: '2rem', color: '#fff' }}>Subscription Management</h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
              <Subscription userTier={userTier} />
              <SubscriptionHistory userTier={userTier} />
            </div>
          </div>
    </>
  );
};

export default SubscriptionPage;
