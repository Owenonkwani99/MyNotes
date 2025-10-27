import { verifyTokenFromRequest } from '../../../utils/auth';
import prisma from '../../../lib/prisma';

;;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Check authentication
    const { user, error: authError } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }

    const userId = user.id;
    
    // Check if user already is a scholar
    const userRecord = await prisma.user.findUnique({
      where: { id: userId },
      select: { isScholar: true, userTier: true }
    });
    
    if (userRecord.isScholar) {
      return res.status(400).json({ message: 'User is already a scholar' });
    }
    
    // Check if user has the required tier (A Student or B Student)
    if (userRecord.userTier !== 'A Student' && userRecord.userTier !== 'B Student') {
      return res.status(403).json({ 
        message: 'You need to upgrade to B Student or A Student tier to join the Scholar program'
      });
    }
    
    // Update user as a scholar
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { 
        isScholar: true,
        scholarJoinedAt: new Date()
      }
    });
    
    // Create initial scholar stats
    const scholarStats = await prisma.scholarStats.upsert({
      where: { userId },
      update: {},
      create: {
        userId,
        totalEarnings: 0,
        pendingPayment: 0,
        totalDownloads: 0,
        totalBookmarks: 0,
        documentsUploaded: 0
      }
    });
    
    return res.status(200).json({ 
      message: 'Successfully joined Scholar program',
      user: {
        isScholar: updatedUser.isScholar,
        scholarJoinedAt: updatedUser.scholarJoinedAt,
        scholarStats
      }
    });
  } catch (error) {
    console.error('Error joining scholar program:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
} 