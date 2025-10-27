import prisma from '../../../lib/prisma';
import bcrypt from 'bcryptjs';
import { verifyTokenFromRequest } from '../../../utils/auth';

;;

export default async function handler(req, res) {
  if (req.method !== 'PUT') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Verify using Supabase
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }
    const userId = authUser.id;

    const { currentEmail, newEmail, password } = req.body;

    // Get user
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    // Check if new email is already in use
    const emailExists = await prisma.user.findUnique({
      where: { email: newEmail }
    });

    if (emailExists) {
      return res.status(400).json({ message: 'Email already in use' });
    }

    // Update email
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { email: newEmail }
    });

    return res.status(200).json({ message: 'Email updated successfully' });
  } catch (error) {
    console.error('Update email error:', error);
    return res.status(500).json({ message: 'Internal server error' });
  } finally {
    await prisma.$disconnect();
  }
} 