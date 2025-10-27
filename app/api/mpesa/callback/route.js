import prisma from '../../../lib/prisma';

/**
 * M-Pesa callback handler
 * This endpoint is called by M-Pesa after a payment is processed
 */
export default async function handler(req, res) {
  // M-Pesa callbacks use POST method
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    // Get callback data from M-Pesa
    const {
      Body: {
        stkCallback: {
          MerchantRequestID,
          CheckoutRequestID,
          ResultCode,
          ResultDesc,
          CallbackMetadata
        }
      }
    } = req.body;
    
    console.log('M-Pesa callback received:', JSON.stringify(req.body));
    
    // Find the payment record using the CheckoutRequestID
    const payment = await prisma.payment.findFirst({
      where: {
        transactionId: CheckoutRequestID
      },
      include: {
        user: true
      }
    });
    
    if (!payment) {
      console.error('Payment not found for transaction ID:', CheckoutRequestID);
      return res.status(404).json({ error: 'Payment record not found' });
    }
    
    // Process the payment based on the result code
    if (ResultCode === 0) {
      // Payment successful
      
      // Extract details from callback metadata
      let mpesaReceiptNumber = '';
      let transactionDate = '';
      let phoneNumber = '';
      
      if (CallbackMetadata && CallbackMetadata.Item) {
        CallbackMetadata.Item.forEach(item => {
          if (item.Name === 'MpesaReceiptNumber') {
            mpesaReceiptNumber = item.Value;
          } else if (item.Name === 'TransactionDate') {
            transactionDate = item.Value;
          } else if (item.Name === 'PhoneNumber') {
            phoneNumber = item.Value.toString();
          }
        });
      }
        // Update payment record as completed
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'completed',
          completedAt: new Date(),
          transactionId: mpesaReceiptNumber || CheckoutRequestID
        }
      });
      
      // Calculate subscription dates based on tier and billing cycle
      // For simplicity, we'll assume a monthly subscription initially
      const startDate = new Date();
      let endDate = new Date(startDate);
      let billingCycle = 'monthly';
      
      // Determine billing cycle based on payment amount
      if (payment.amount >= 1000) {
        // Likely a yearly subscription
        endDate = new Date(startDate);
        endDate.setFullYear(endDate.getFullYear() + 1);
        billingCycle = 'yearly';
      } else if (payment.amount >= 450) {
        // Likely a semester subscription (4 months)
        endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 4);
        billingCycle = 'semester';
      } else {
        // Monthly subscription
        endDate.setMonth(endDate.getMonth() + 1);
      }
        // Import email notification utility
      const { sendSubscriptionConfirmationEmail } = require('../../../utils/emailNotifications');
      
      // Cancel any existing active subscriptions for this user
      await prisma.subscription.updateMany({
        where: {
          userId: payment.userId,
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
          userId: payment.userId,
          tierName: payment.tierName,
          startDate,
          endDate,
          autoRenew: true, // Default to auto-renew for paid subscriptions
          isActive: true,
          billingCycle
        }
      });
      
      // Update user's tier
      await prisma.user.update({
        where: { id: payment.userId },
        data: { userTier: payment.tierName }
      });
      
      // Send confirmation email asynchronously
      if (payment.user && payment.user.email) {
        sendSubscriptionConfirmationEmail(payment.user.email, newSubscription, payment)
          .catch(err => console.error('Failed to send confirmation email:', err));
      }
      
      // Cancel any existing active subscriptions
      await prisma.subscription.updateMany({
        where: {
          userId: payment.userId,
          isActive: true
        },
        data: {
          isActive: false,
          cancelledAt: new Date()
        }
      });
      
      // Create a new subscription
      await prisma.subscription.create({
        data: {
          userId: payment.userId,
          tierName: payment.tierName,
          startDate,
          endDate,
          isActive: true,
          autoRenew: true
        }
      });
      
      // Update user tier
      await prisma.user.update({
        where: { id: payment.userId },
        data: { userTier: payment.tierName }
      });
      
      // Success response to M-Pesa
      return res.status(200).json({
        message: 'Payment processed successfully',
        status: 'success'
      });
    } else {
      // Payment failed
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'failed',
          completedAt: new Date()
        }
      });
      
      return res.status(200).json({
        message: 'Payment failed',
        status: 'failed',
        reason: ResultDesc
      });
    }
  } catch (error) {
    console.error('M-Pesa callback error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while processing the payment callback',
      details: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
