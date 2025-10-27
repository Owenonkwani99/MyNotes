import ChatUpgrade from '../../components/dashboard/ChatUpgrade';
import { getServerUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Head from 'next/head'

export default async function ChatUpgradePage() {
  const { user } = await getServerUser();
  const userTier =
    user?.Tier?.name ||
    user?.tier?.name ||
    user?.tier_id ||
    user?.userTier ||
    user?.tier ||
    'Free';

  // SSR redirect for paid users
  if (userTier !== 'Free') {
    redirect('/dashboard/chat');
  }

  return (
    <>
      <Head>
        <title>Chat Upgrade | MyNotes</title>
        <meta
          name="description"
          content="Upgrade plan to get access to exclusive features"
        />
      </Head>
      <ChatUpgrade userTier={userTier} />
    </>
  );
}
