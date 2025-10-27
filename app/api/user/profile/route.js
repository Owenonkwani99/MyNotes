import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

;;

export default async function handler(req, res) {
  if (!['GET', 'PUT'].includes(req.method)) {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Verify token using shared Supabase helper
    const { user, error } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized', error });
    }
    const userId = user.id;

    if (req.method === 'GET') {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          university: true,
          course: true,
          yearOfStudy: true,
          userTier: true,
          createdAt: true,
          lastLogin: true
        }
      });

      return res.status(200).json(user);
    }

    if (req.method === 'PUT') {
      const {
        firstName,
        lastName,
        university,
        course,
        yearOfStudy
      } = req.body;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          firstName,
          lastName,
          university,
          course,
          yearOfStudy
        },
        select: {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          university: true,
          course: true,
          yearOfStudy: true,
          userTier: true,
          createdAt: true,
          lastLogin: true
        }
      });

      return res.status(200).json(updatedUser);
    }
  } catch (error) {
    console.error('Profile error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  } finally {
    await prisma.$disconnect();
  }
} 