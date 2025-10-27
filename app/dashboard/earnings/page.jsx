import ScholarEarnings from '../../components/dashboard/ScholarEarnings';
import Head from 'next/head';
import { getServerUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function EarningsPage() {
  const { user } = await getServerUser();

  // Redirect non-scholars to scholar program page
  if (!user?.isScholar) {
    redirect('/dashboard/scholar-program');
  }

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
        <title>My Earnings | MyNotes</title>
        <meta name="description" content="Track your scholar earnings and activity" />
      </Head>
      <ScholarEarnings userTier={userTier} />
    </>
  );
}
