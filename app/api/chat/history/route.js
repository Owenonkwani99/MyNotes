import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify using shared Supabase helper
    const { user, error } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized', details: error });
    }

    const userId = user.id;

    // Get all chats for the user
    const chats = await prisma.chat.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        // Get the last message for chat preview
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' }
        }
      }
    });

    return res.status(200).json({ chats });
  } catch (error) {
    console.error('Chat history API error:', error);
    return res.status(500).json({ error: 'Failed to fetch chat history' });
  }
}