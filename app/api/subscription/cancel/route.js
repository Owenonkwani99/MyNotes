import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

/**
 * API endpoint for cancelling a subscription
 * 
 * POST: Cancel an active subscription
 */
export default async function handler(req, res) {
  try {
    // Verify user authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Unauthorized. Please log in again.', details: authError });
    }
    const user = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Only allow POST method for cancellation
    if (req.method !== 'POST') {
      return res.status(405).json({ error: 'Method not allowed' });
    }
    
    // Find active subscription
    const activeSubscription = await prisma.subscription.findFirst({
      where: {
        userId: user.id,
        isActive: true
      }
    });
    
    if (!activeSubscription) {
      return res.status(404).json({ error: 'No active subscription found' });
    }

    // Cancel subscription
    const cancelledSubscription = await prisma.subscription.update({
      where: {
        id: activeSubscription.id
      },
      data: {
        isActive: false,
        autoRenew: false,
        cancelledAt: new Date()
      }
    });
      // If immediate downgrade is requested, change user tier to Free immediately
    const { immediateDowngrade } = req.body;
    
    // Import email notification utility
    const { sendCancellationEmail } = require('../../../utils/emailNotifications');
    
    if (immediateDowngrade) {
      await prisma.user.update({
        where: { id: user.id },
        data: { userTier: 'Free' }
      });
      
      // Send cancellation email asynchronously
      if (user.email) {
        sendCancellationEmail(user.email, cancelledSubscription, true)
          .catch(err => console.error('Failed to send cancellation email:', err));
      }
      
      return res.status(200).json({
        message: 'Subscription cancelled and downgraded to Free tier immediately',
        subscription: cancelledSubscription
      });
    }
    
    // Send cancellation email asynchronously (for end-of-period cancellation)
    if (user.email) {
      sendCancellationEmail(user.email, cancelledSubscription, false)
        .catch(err => console.error('Failed to send cancellation email:', err));
    }
    
    return res.status(200).json({
      message: 'Subscription cancelled successfully. Your current plan will remain active until the end of your billing period.',
      subscription: cancelledSubscription
    });
  } catch (error) {
    console.error('Subscription cancellation API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while cancelling your subscription',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
