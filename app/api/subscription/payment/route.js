import prisma from '../../../lib/prisma';
import mpesaAPI from '../../../utils/mpesa';
import { verifyTokenFromRequest } from '../../../utils/auth';

// Supabase token verification happens via utils/auth

/**
 * Get tier price based on tier name and billing cycle
 */
const getTierPrice = async (tierName, billingCycle) => {
  // Fetch tier from database
  const tier = await prisma.tier.findUnique({
    where: { name: tierName }
  });
  
  if (!tier) {
    return null;
  }
  
  // Base price (typically monthly price)
  let price = tier.price || 0;
  
  // Apply discounts for different billing cycles
  if (billingCycle === 'yearly') {
    // Apply 15% annual discount
    price = price * 12 * 0.85; 
  } else if (billingCycle === 'semester') {
    // Semester is 4 months with 10% discount
    price = price * 4 * 0.9; 
  }
  
  return price;
};

/**
 * API endpoint for processing subscription payments
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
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
    
    const { tierName, billingCycle, phoneNumber } = req.body;
    
    if (!tierName || !phoneNumber) {
      return res.status(400).json({ error: 'Tier name and phone number are required' });
    }
    
    // Format phone number (ensure it includes country code)
    let formattedPhone = phoneNumber;
    if (!phoneNumber.startsWith('+')) {
      // If no country code, assume Kenya (+254)
      if (phoneNumber.startsWith('0')) {
        formattedPhone = '+254' + phoneNumber.substring(1);
      } else if (!phoneNumber.startsWith('254')) {
        formattedPhone = '+254' + phoneNumber;
      } else {
        formattedPhone = '+' + phoneNumber;
      }
    }
    
    // Check if tier exists
    const tier = await prisma.tier.findUnique({
      where: { name: tierName }
    });
    
    if (!tier) {
      return res.status(404).json({ error: 'Tier not found' });
    }
    
    // Calculate price based on tier and billing cycle
    const price = await getTierPrice(tierName, billingCycle);
    
    if (price === null) {
      return res.status(500).json({ error: 'Failed to calculate price' });
    }
    
    // If upgrading to free tier, no payment needed
    if (price === 0) {
      // Create subscription record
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
      
      const startDate = new Date();
      let endDate = new Date(startDate);
      
      // Set end date based on billing cycle
      if (billingCycle === 'yearly') {
        endDate.setFullYear(endDate.getFullYear() + 1);
      } else if (billingCycle === 'semester') {
        endDate.setMonth(endDate.getMonth() + 4);
      } else {
        endDate.setMonth(endDate.getMonth() + 1);
      }
      
      const subscription = await prisma.subscription.create({
        data: {
          userId: user.id,
          tierName,
          startDate,
          endDate,
          isActive: true,
          autoRenew: true
        }
      });
      
      // Update user tier
      await prisma.user.update({
        where: { id: user.id },
        data: { userTier: tierName }
      });
      
      return res.status(200).json({
        message: 'Subscription updated successfully (no payment required)',
        subscription
      });
    }
    
    // Generate unique reference ID for the payment
    const referenceId = `SUB-${user.id.substr(0, 8)}-${Date.now().toString().substr(-8)}`;
    
    // Record pending payment in database
    const paymentRecord = await prisma.payment.create({
      data: {
        userId: user.id,
        amount: price,
        status: 'pending',
        paymentMethod: 'M-Pesa',
        currency: 'KES',
        tierName,
        createdAt: new Date()
      }
    });
    
    // Initiate M-Pesa payment
    const mpesaResponse = await mpesaAPI.initiatePayment(
      formattedPhone,
      price,
      referenceId
    );
    
    // Update payment record with transaction ID
    await prisma.payment.update({
      where: { id: paymentRecord.id },
      data: {
        transactionId: mpesaResponse.CheckoutRequestID || referenceId
      }
    });
    
    return res.status(200).json({
      message: 'Payment initiated successfully',
      paymentId: paymentRecord.id,
      transactionId: mpesaResponse.CheckoutRequestID || referenceId,
      checkoutId: mpesaResponse.CheckoutRequestID
    });
  } catch (error) {
    console.error('Payment API error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing your payment',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
