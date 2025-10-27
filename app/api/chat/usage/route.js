import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify using Supabase
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Unauthorized', details: authError });
    }

    const dbUser = await prisma.user.findUnique({ where: { id: authUser.id }, include: { Tier: true } });
    if (!dbUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userId = dbUser.id;

    // Set limit based on user tier
    let limit = 0;
    if (dbUser.Tier?.name === 'A Student') {
      limit = 100;
    } else if (dbUser.Tier?.name === 'B Student') {
      limit = 50;
    }

    // Count messages for current month
    const currentMonth = new Date().getMonth() + 1;
    const currentYear = new Date().getFullYear();
    
    const used = await prisma.chatMessage.count({
      where: {
        userId,
        role: 'user', // Only count user messages
        createdAt: {
          gte: new Date(`${currentYear}-${currentMonth}-01`),
          lt: new Date(currentMonth === 12 
            ? `${currentYear + 1}-01-01` 
            : `${currentYear}-${currentMonth + 1}-01`)
        }
      }
    });

    return res.status(200).json({ used, limit });
  } catch (error) {
    console.error('Chat usage API error:', error);
    return res.status(500).json({ error: 'Failed to fetch usage stats' });
  }
} 