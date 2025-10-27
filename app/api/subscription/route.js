import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

/**
 * API endpoint for managing user subscriptions
 * 
 * GET: Get current user's subscription details
 * POST: Create a new subscription (tier upgrade)
 */
export default async function handler(req, res) {
  try {
    // Verify user authentication
    const { user, error } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized. Please log in again.', details: error });
    }

    // GET: Fetch current subscription details
    if (req.method === 'GET') {
      // Find current active subscription
      const activeSubscription = await prisma.subscription.findFirst({
        where: {
          userId: user.id,
          isActive: true
        }
      });

      // Get recent payments
      const recentPayments = await prisma.payment.findMany({
        where: {
          userId: user.id
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 5
      });
      
      return res.status(200).json({
        currentTier: user.userTier,
        subscription: activeSubscription,
        payments: recentPayments
      });
    }
    
    // POST: Create a new subscription (upgrade/downgrade)
    if (req.method === 'POST') {
      const { tierName, autoRenew = true, billingCycle } = req.body;
      
      if (!tierName) {
        return res.status(400).json({ error: 'Tier name is required' });
      }
      
      // Check if tier exists
      const tier = await prisma.tier.findUnique({
        where: { name: tierName }
      });
      
      if (!tier) {
        return res.status(404).json({ error: 'Tier not found' });
      }

      // Calculate subscription dates based on billing cycle
      const startDate = new Date();
      let endDate;
      
      if (billingCycle === 'yearly') {
        endDate = new Date(startDate);
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else {
        // Default to monthly
        endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);
      }
      
      // Cancel existing active subscriptions
      await prisma.subscription.updateMany({
        where: {
          userId: user.id,
          isActive: true
        },
        data: {
          isActive: false,
          cancelledAt: new Date()
        }
      });
      
      // Create new subscription
      const newSubscription = await prisma.subscription.create({
        data: {
          userId: user.id,
          tierName,
          startDate,
          endDate,
          isActive: true,
          autoRenew
        }
      });
      
      // Update user tier
      await prisma.user.update({
        where: { id: user.id },
        data: { userTier: tierName }
      });
      
      return res.status(201).json({
        message: `Successfully ${user.userTier === tierName ? 'renewed' : user.userTier === 'Free' ? 'upgraded to' : tierName === 'Free' ? 'downgraded to' : 'changed to'} ${tierName} tier`,
        subscription: newSubscription
      });
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Subscription API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your subscription request',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
