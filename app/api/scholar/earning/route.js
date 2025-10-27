import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

export default async function handler(req, res) {
  try {
    // Verify authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }
    const userId = authUser.id;

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isScholar: true }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Only scholars can access this endpoint
    if (!user.isScholar) {
      return res.status(403).json({ message: 'Forbidden: Scholar access only' });
    }

    // GET: Fetch creator earnings
    if (req.method === 'GET') {
      try {
        // Fetch stats from ScholarStats first as it's more likely to exist
        const stats = await prisma.scholarStats.findUnique({
          where: { userId },
          select: {
            totalEarnings: true,
            pendingPayment: true,
            totalDownloads: true,
            totalBookmarks: true
          }
        });        // Try to fetch from CreatorEarnings table (may not exist)
        let earnings = [];
        try {
          // Check if CreatorEarnings model exists in the Prisma client
          if (typeof prisma.creatorEarnings?.findMany === 'function') {
            earnings = await prisma.creatorEarnings.findMany({
              where: { creatorId: userId },
              include: {
                period: {
                  select: {
                    month: true,
                    year: true,
                    totalPool: true,
                    status: true
                  }
                }
              },
              orderBy: [
                { period: { year: 'desc' } },
                { period: { month: 'desc' } }
              ]
            });
          } else {
            // CreatorEarnings model isn't available in this environment
            console.log('CreatorEarnings table not available in this environment');
          }
          
          // If we have stats but no earnings records, create a placeholder earnings record
          if (earnings.length === 0 && stats && stats.totalEarnings > 0) {
            const currentDate = new Date();
            earnings = [{
              id: 'placeholder',
              isPaid: false,
              earnings: stats.pendingPayment,
              totalScore: 0,
              poolShare: 0,
              period: {
                month: currentDate.getMonth() + 1,
                year: currentDate.getFullYear(),
                totalPool: 0,
                status: 'open'
              }
            }];
          }
        } catch (innerError) {
          console.error('Error fetching creator earnings, this might be expected if table does not exist:', innerError);
          // Continue with empty earnings
        }

        return res.status(200).json({ 
          earnings,
          stats: stats || { totalEarnings: 0, pendingPayment: 0, totalDownloads: 0, totalBookmarks: 0 }
        });
      } catch (innerError) {
        console.error('Error in GET earnings handler:', innerError);
        return res.status(500).json({ 
          message: 'Error fetching earnings data',
          error: innerError.message
        });
      }
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Creator earnings error:', error);
    return res.status(500).json({ 
      message: 'Internal server error', 
      error: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
