import Head from 'next/head';
import Checkout from '../../components/dashboard/Checkout';
import { getServerUser } from '@/lib/auth';

export default async function CheckoutPage({ searchParams }) {
  const { user } = await getServerUser();
  const userTier =
    user?.Tier?.name ||
    user?.tier?.name ||
    user?.tier_id ||
    user?.userTier ||
    user?.tier ||
    'Free';

  const tier = searchParams?.tier || 'Free';
  const cycle = searchParams?.cycle || 'monthly';

  return (
    <>
      <Head>
        <title>Complete Your Purchase | MyNotes</title>
        <meta name="description" content="Complete your subscription upgrade" />
      </Head>
        <Checkout userTier={userTier} selectedTier={tier} billingCycle={cycle} />
    </>
  );
}
