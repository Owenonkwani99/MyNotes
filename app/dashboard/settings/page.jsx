import Head from 'next/head';
import Settings from '../../components/dashboard/Settings';
import {getServerUser} from '@/lib/auth';

const SettingsPage = async () => {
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
        <title>Settings | MyNotes</title>
        <meta
          name="description"
          content="Customize your MyNotes experience and manage your account settings"
        />
      </Head>
      <Settings user={user} userTier={userTier} />
    </>
  );
};

export default SettingsPage;
