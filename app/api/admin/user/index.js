import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

// Supabase handles auth


export default async function handler(req, res) {
  try {
    // Only allow GET method
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    // Get a list of users with full info for admin management

    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        Tier: { select: { name: true, id: true } },
        isActive: true,
        createdAt: true
      },
      orderBy: {
        username: 'asc'
      }
    });

    // Map to flat structure for frontend
    const mappedUsers = users.map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      tier: u.Tier?.name || 'Free',
      tier_id: u.Tier?.id || '',
      status: u.isActive ? 'active' : 'inactive',
      createdAt: u.createdAt
    }));

    return res.status(200).json({ users: mappedUsers });
  } catch (error) {
    console.error('Admin users API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
