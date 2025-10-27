import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

export default async function handler(req, res) {
  try {
    // Authentication and authorization check
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }

    // Check if user is an admin
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: { role: true }
    });

    if (!user || user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    if (req.method === 'GET') {
      const { 
        page = 1, 
        limit = 10, 
        startDate, 
        endDate, 
        userId 
      } = req.query;

      const where = {
        type: 'SUSPICIOUS_ACTIVITY',
        ...(startDate && endDate ? {
          createdAt: {
            gte: new Date(startDate),
            lte: new Date(endDate)
          }
        } : {}),
        ...(userId ? { userId } : {})
      };

      const [logs, total] = await Promise.all([
        prisma.adminLog.findMany({
          where,
          orderBy: { createdAt: 'desc' },
          skip: (parseInt(page) - 1) * parseInt(limit),
          take: parseInt(limit),
        }),
        prisma.adminLog.count({ where })
      ]);

      return res.status(200).json({
        logs,
        pagination: {
          total,
          pages: Math.ceil(total / limit),
          currentPage: parseInt(page),
          perPage: parseInt(limit)
        }
      });
    }

    // Handle other methods
    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Error in suspicious activity endpoint:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
