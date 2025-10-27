import Head from 'next/head';
import Dashboard from '@/components/admin/Dashboard';
import { getServerUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminDashboardPage() {
  const { user } = await getServerUser();
  if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    redirect('/admin/auth/login');
  }
  return (
    <>
      <Head>
        <title>Admin Dashboard</title>
        <meta name="description" content="Admin dashboard for managing the platform" />
      </Head>
        <Dashboard user={user} />
    </>
  );
}