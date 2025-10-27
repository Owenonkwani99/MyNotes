
import prisma from '../../../../../lib/prisma';

// PATCH: Update user role or tier
export default async function handler(req, res) {
  try {
    const { id } = req.query;
    if (!id) return res.status(400).json({ error: 'User ID required' });

    if (req.method === 'PATCH') {
      const { role, tier_id } = req.body;
      const updateData = {};
      if (role) updateData.role = role;
      if (tier_id) updateData.tier_id = tier_id;
      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ error: 'No update fields provided' });
      }
      const updated = await prisma.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          Tier: { select: { name: true, id: true } },
          isActive: true,
          createdAt: true
        }
      });
      return res.status(200).json({ user: {
        id: updated.id,
        username: updated.username,
        email: updated.email,
        role: updated.role,
        tier: updated.Tier?.name || 'Free',
        tier_id: updated.Tier?.id || '',
        status: updated.isActive ? 'active' : 'inactive',
        createdAt: updated.createdAt
      }});
    }

    if (req.method === 'GET') {
      const user = await prisma.user.findUnique({
        where: { id },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          Tier: { select: { name: true, id: true } },
          isActive: true,
          createdAt: true
        }
      });
      if (!user) return res.status(404).json({ error: 'User not found' });
      return res.status(200).json({ user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        tier: user.Tier?.name || 'Free',
        tier_id: user.Tier?.id || '',
        status: user.isActive ? 'active' : 'inactive',
        createdAt: user.createdAt
      }});
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Admin user [id] API error:', error);
    return res.status(500).json({ error: 'An error occurred', details: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
