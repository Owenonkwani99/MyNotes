import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

// Verify admin authorization via Supabase token
const verifyAdmin = async (req) => {
  const { user, error } = await verifyTokenFromRequest(req);
  if (!user || error) return null;
  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || !['ADMIN', 'SUPER_ADMIN'].includes(dbUser.role)) return null;
  return dbUser;
};

export default async function handler(req, res) {
  try {
    // Verify admin authorization
    const admin = await verifyAdmin(req);
    
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized. Admin access required.' });
    }

    // GET: Fetch all subscriptions
    if (req.method === 'GET') {
      const subscriptions = await prisma.subscription.findMany({
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              userTier: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        }
      });
      
      return res.status(200).json({ subscriptions });
    }
    
    // POST: Create a new subscription
    if (req.method === 'POST') {
      const { userId, tierName, autoRenew, billingCycle, isActive } = req.body;
      
      if (!userId || !tierName) {
        return res.status(400).json({ error: 'User ID and tier name are required' });
      }
      
      // Check if user exists
      const user = await prisma.user.findUnique({
        where: { id: userId }
      });
      
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      
      // Check if tier exists
      const tier = await prisma.tier.findUnique({
        where: { name: tierName }
      });
      
      if (!tier) {
        return res.status(404).json({ error: 'Tier not found' });
      }
      
      // Calculate subscription period based on billing cycle
      const startDate = new Date();
      let endDate = new Date(startDate);
      
      if (billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else if (billingCycle === 'semester') {
        endDate.setMonth(endDate.getMonth() + 4); // 4 months for semester
      } else {
        // Default to monthly
        endDate.setMonth(endDate.getMonth() + 1);
      }
      
      // Cancel any existing active subscriptions for this user
      if (isActive) {
        await prisma.subscription.updateMany({
          where: {
            userId,
            isActive: true
          },
          data: {
            isActive: false,
            cancelledAt: new Date()
          }
        });
      }
      
      // Create new subscription
      const newSubscription = await prisma.subscription.create({
        data: {
          userId,
          tierName,
          startDate,
          endDate,
          autoRenew: autoRenew || false,
          isActive: isActive || true,
          billingCycle: billingCycle || 'monthly'
        }
      });
      
      // If subscription is active, update user's tier
      if (isActive) {
        await prisma.user.update({
          where: { id: userId },
          data: { userTier: tierName }
        });
      }
      
      return res.status(201).json({ 
        message: 'Subscription created successfully',
        subscription: newSubscription
      });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Admin subscriptions API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
