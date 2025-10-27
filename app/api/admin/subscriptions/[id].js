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
  // Get subscription ID from URL
  const { id } = req.query;
  
  if (!id) {
    return res.status(400).json({ error: 'Subscription ID is required' });
  }
  
  try {
    // Verify admin authorization
    const admin = await verifyAdmin(req);
    
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized. Admin access required.' });
    }
    
    // GET: Fetch single subscription
    if (req.method === 'GET') {
      const subscription = await prisma.subscription.findUnique({
        where: { id },
        include: {
          user: {
            select: {
              id: true,
              username: true,
              email: true,
              userTier: true
            }
          }
        }
      });
      
      if (!subscription) {
        return res.status(404).json({ error: 'Subscription not found' });
      }
      
      return res.status(200).json({ subscription });
    }
    
    // PUT: Update subscription
    if (req.method === 'PUT') {
      const { tierName, autoRenew, billingCycle, isActive } = req.body;
      
      // Get the current subscription data
      const currentSubscription = await prisma.subscription.findUnique({
        where: { id },
        include: { user: true }
      });
      
      if (!currentSubscription) {
        return res.status(404).json({ error: 'Subscription not found' });
      }
      
      // Check if tier exists if changing
      if (tierName && tierName !== currentSubscription.tierName) {
        const tier = await prisma.tier.findUnique({
          where: { name: tierName }
        });
        
        if (!tier) {
          return res.status(404).json({ error: 'Tier not found' });
        }
      }
      
      // If activating this subscription, deactivate other active subscriptions for this user
      if (isActive && !currentSubscription.isActive) {
        await prisma.subscription.updateMany({
          where: {
            userId: currentSubscription.userId,
            isActive: true,
            id: { not: id }
          },
          data: {
            isActive: false,
            cancelledAt: new Date()
          }
        });
      }
      
      // Update subscription
      const updatedSubscription = await prisma.subscription.update({
        where: { id },
        data: {
          tierName: tierName || currentSubscription.tierName,
          autoRenew: autoRenew !== undefined ? autoRenew : currentSubscription.autoRenew,
          billingCycle: billingCycle || currentSubscription.billingCycle,
          isActive: isActive !== undefined ? isActive : currentSubscription.isActive
        }
      });
      
      // If subscription is active and tier changed, update user's tier
      if (updatedSubscription.isActive && tierName && tierName !== currentSubscription.user.userTier) {
        await prisma.user.update({
          where: { id: currentSubscription.userId },
          data: { userTier: tierName }
        });
      }
      
      // If subscription was deactivated and user was using this tier, reset to Free
      if (!updatedSubscription.isActive && 
          currentSubscription.isActive && 
          currentSubscription.user.userTier === currentSubscription.tierName) {
        await prisma.user.update({
          where: { id: currentSubscription.userId },
          data: { userTier: 'Free' }
        });
      }
      
      return res.status(200).json({
        message: 'Subscription updated successfully',
        subscription: updatedSubscription
      });
    }
    
    // DELETE: Delete subscription
    if (req.method === 'DELETE') {
      // Get the subscription first
      const subscription = await prisma.subscription.findUnique({
        where: { id },
        include: { user: true }
      });
      
      if (!subscription) {
        return res.status(404).json({ error: 'Subscription not found' });
      }
      
      // If this was an active subscription and the user's tier matches this subscription's tier,
      // set the user back to Free tier
      if (subscription.isActive && subscription.user.userTier === subscription.tierName) {
        await prisma.user.update({
          where: { id: subscription.userId },
          data: { userTier: 'Free' }
        });
      }
      
      // Delete the subscription
      await prisma.subscription.delete({
        where: { id }
      });
      
      return res.status(200).json({ message: 'Subscription deleted successfully' });
    }
    
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (error) {
    console.error('Admin subscription API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your request',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
