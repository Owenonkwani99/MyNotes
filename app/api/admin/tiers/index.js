import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

// Supabase handles auth

// Verify admin authorization using Supabase helper
const verifyAdmin = async (req) => {
  const { user, error } = await verifyTokenFromRequest(req);
  if (!user) return null;
  if (!['ADMIN', 'SUPER_ADMIN'].includes(user.role)) return null;
  return user;
};

export default async function handler(req, res) {
  try {
    // Verify admin authorization
    const admin = await verifyAdmin(req);
    
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized. Admin access required.' });
    }

    // GET: Fetch all tiers
    if (req.method === 'GET') {
      const tiers = await prisma.tier.findMany({
        orderBy: {
          price: 'asc'
        }
      });
      
      return res.status(200).json({ tiers });
    }
    
    // POST: Create a new tier
    if (req.method === 'POST') {
      const { name, description, price, maxDocumentUploads } = req.body;
      
      if (!name) {
        return res.status(400).json({ error: 'Tier name is required' });
      }
      
      // Check if tier already exists
      const existingTier = await prisma.tier.findUnique({
        where: { name }
      });
      
      if (existingTier) {
        return res.status(409).json({ error: 'Tier with this name already exists' });
      }
      
      // Create new tier
      const newTier = await prisma.tier.create({
        data: {
          name,
          description,
          price: price !== undefined ? price : 0,
          maxDocumentUploads: maxDocumentUploads !== undefined ? maxDocumentUploads : 5
        }
      });
      
      return res.status(201).json({
        message: 'Tier created successfully',
        tier: newTier
      });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Admin tiers API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
