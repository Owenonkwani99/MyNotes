import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

;;
// Supabase handles auth via shared helper

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    // Verify user authentication
    const { user, error } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized. Please log in again.', details: error });
    }
    
    // Get user's document upload count
    const documentCount = await prisma.chatDocument.count({
      where: { userId: user.id }
    });
    
    // Get chat message count for current month
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const messageCount = await prisma.chatMessage.count({
      where: {
        userId: user.id,
        createdAt: {
          gte: new Date(`${currentYear}-${currentMonth}-01`),
          lt: new Date(currentMonth === 12 
            ? `${currentYear + 1}-01-01` 
            : `${currentYear}-${currentMonth + 1}-01`)
        }
      }
    });
    
    // Return tier limits
    return res.status(200).json({
      tier: user.userTier || user?.tier?.name,
      limits: {
        maxDocumentUploads: (user.userTier || user?.tier?.name) === 'A Student' ? 30 : 
                            (user.userTier || user?.tier?.name) === 'B Student' ? 10 : 5,
        currentDocumentUploads: documentCount,
        maxMessagesPerMonth: (user.userTier || user?.tier?.name) === 'A Student' ? 100 :
                             (user.userTier || user?.tier?.name) === 'B Student' ? 50 : 20,
        currentMessagesThisMonth: messageCount
      }
    });
    
  } catch (error) {
    console.error('API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while fetching tier limits',
      details: error.message
    });
  }
}
