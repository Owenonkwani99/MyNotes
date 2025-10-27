import prisma from '../../../../lib/prisma';

export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    const tiers = await prisma.tier.findMany({
      select: { id: true, name: true }
    });
    return res.status(200).json({ tiers });
  } catch (error) {
    console.error('Admin tiers API error:', error);
    return res.status(500).json({ error: 'An error occurred', details: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
