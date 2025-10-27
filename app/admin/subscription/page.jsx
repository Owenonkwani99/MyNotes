import SubscriptionManagement from '@/components/admin/SubscriptionManagement';
import { getServerUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Head from 'next/head';

export default async function SubscriptionsAdminPage() {
  const { user } = await getServerUser();
  if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    redirect('/admin/auth/login');
  }
  return (
    <>
      <Head>
        <title>Subscription Management | MyNotes Admin</title>
      </Head>
      <SubscriptionManagement user={user} />
    </>
  );
}
