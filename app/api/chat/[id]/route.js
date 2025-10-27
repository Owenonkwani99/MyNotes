import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

;;

export default async function handler(req, res) {
  const { id } = req.query;

  // Handle GET request to fetch a specific chat
  if (req.method === 'GET') {
    try {
      const { user, error } = await verifyTokenFromRequest(req);
      
      if (!user) {
        return res.status(401).json({ error: 'Unauthorized', details: error });
      }

      const userId = user.id;

      // Get the chat with its messages
      const chat = await prisma.chat.findUnique({
        where: { 
          id,
          userId // Ensure the chat belongs to the user
        },
        include: {
          messages: {
            orderBy: { createdAt: 'asc' }
          }
        }
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat not found' });
      }

      return res.status(200).json(chat);
    } catch (error) {
      console.error('Fetch chat API error:', error);
      return res.status(500).json({ error: 'Failed to fetch chat' });
    }
  }

  // Handle DELETE request
  if (req.method === 'DELETE') {
    try {
      // Verify using shared Supabase helper
      const { user, error } = await verifyTokenFromRequest(req);
      
      if (!user) {
        return res.status(401).json({ error: 'Unauthorized', details: error });
      }

      const userId = user.id;

      // Check if chat exists and belongs to user
      const chat = await prisma.chat.findUnique({
        where: { id }
      });

      if (!chat) {
        return res.status(404).json({ error: 'Chat not found' });
      }

      if (chat.userId !== userId) {
        return res.status(403).json({ error: 'Forbidden' });
      }

      // Delete all messages first (cascade delete might not be set up)
      await prisma.chatMessage.deleteMany({
        where: { chatId: id }
      });

      // Delete the chat
      await prisma.chat.delete({
        where: { id }
      });

      return res.status(200).json({ message: 'Chat deleted successfully' });
    } catch (error) {
      console.error('Delete chat API error:', error);
      return res.status(500).json({ error: 'Failed to delete chat' });
    }
  }

  // Handle unsupported methods
  return res.status(405).json({ error: 'Method not allowed' });
} 