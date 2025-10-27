import Head from 'next/head';
import Chat from '../../components/dashboard/Chat';
import { getServerUser} from '@/lib/auth';

const ChatPage = async () => {
  const user = await getServerUser();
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
        <title>MyComrade | Your AI Study Buddy</title>
        <meta
          name="description"
          content="Chat with our AI assistant to get help with your studies"
        />
      </Head>
          <Chat userTier={tierName} />
    </>
  );
};

export default ChatPage;
