import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

export default async function handler(req, res) {
  try {
    // Admin authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }
    const userId = authUser.id;

    // Check if admin
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    });

    if (!user?.role || !['ADMIN', 'SUPER_ADMIN', 'MODERATOR'].includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // GET: Fetch all royalty periods
    if (req.method === 'GET') {
      const periods = await prisma.royaltyPeriod.findMany({
        orderBy: [
          { year: 'desc' },
          { month: 'desc' }
        ]
      });

      return res.status(200).json({ periods });
    }
    
    // POST: Create a new royalty period
    if (req.method === 'POST') {
      const { month, year, totalPool } = req.body;
      
      if (!month || !year || !totalPool) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Create or update the royalty period
      const period = await prisma.royaltyPeriod.upsert({
        where: {
          month_year: {
            month,
            year
          }
        },
        update: {
          totalPool,
          status: 'open'
        },
        create: {
          month,
          year,
          totalPool,
          status: 'open'
        }
      });

      return res.status(201).json({ 
        success: true, 
        message: 'Royalty period created successfully', 
        period 
      });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Royalty period error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
