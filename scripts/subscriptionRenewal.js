/**
 * Subscription Renewal Job
 * 
 * This script handles automatic renewal of subscriptions.
 * It should be run daily via a cron job or similar scheduling mechanism.
 * 
 * Usage: node scripts/subscriptionRenewal.js
 */

const { PrismaClient } = require('@prisma/client');
const { initiatePayment } = require('../utils/mpesa');

const prisma = new PrismaClient();

async function main() {
  console.log('Starting subscription renewal job...');
  
  try {
    // Get current date
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
    
    // Find subscriptions that:
    // 1. Are active
    // 2. Have autoRenew enabled
    // 3. End today
    const expiringSubscriptions = await prisma.subscription.findMany({
      where: {
        isActive: true,
        autoRenew: true,
        endDate: {
          gte: todayStart,
          lte: todayEnd
        }
      },
      include: {
        user: true
      }
    });
    
    console.log(`Found ${expiringSubscriptions.length} subscriptions to renew`);
    
    // Process each subscription
    for (const subscription of expiringSubscriptions) {
      try {
        console.log(`Processing renewal for subscription ID: ${subscription.id} (User: ${subscription.user.username})`);
        
        // Calculate new subscription period
        const startDate = new Date();
        let endDate = new Date(startDate);
        
        if (subscription.billingCycle === 'yearly') {
          endDate.setFullYear(endDate.getFullYear() + 1);
        } else if (subscription.billingCycle === 'semester') {
          endDate.setMonth(endDate.getMonth() + 4); // 4 months for semester
        } else {
          // Default to monthly
          endDate.setMonth(endDate.getMonth() + 1);
        }
        
        // Get tier price
        const tier = await prisma.tier.findUnique({
          where: { name: subscription.tierName }
        });
        
        if (!tier) {
          console.error(`Tier not found for subscription ID: ${subscription.id}`);
          continue;
        }
        
        // Calculate amount based on billing cycle
        let amount = tier.price || 0;
        
        if (subscription.billingCycle === 'yearly') {
          amount = amount * 12 * 0.85; // 15% discount for annual billing
        } else if (subscription.billingCycle === 'semester') {
          amount = amount * 4 * 0.9; // 10% discount for semester billing
        }
        
        // Create payment record
        const payment = await prisma.payment.create({
          data: {
            userId: subscription.userId,
            amount,
            method: 'auto-renewal',
            status: 'pending',
            description: `Auto-renewal for ${subscription.tierName} subscription (${subscription.billingCycle})`,
            tierName: subscription.tierName
          }
        });
        
        // Create new subscription
        await prisma.subscription.create({
          data: {
            userId: subscription.userId,
            tierName: subscription.tierName,
            startDate,
            endDate,
            autoRenew: true,
            isActive: true,
            billingCycle: subscription.billingCycle
          }
        });
        
        // Mark old subscription as inactive
        await prisma.subscription.update({
          where: { id: subscription.id },
          data: { isActive: false }
        });
        
        // Update payment record as completed (simulating successful payment)
        await prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: 'completed',
            completedAt: new Date()
          }
        });
        
        console.log(`Successfully renewed subscription for user ${subscription.user.username}`);
        
        // Add code here to integrate with your actual payment processing
        // For example, initiating M-Pesa payment if you have user's phone number
        // or sending an email with payment instructions
        
        // If you want to add email notifications
        // await sendRenewalEmail(subscription.user.email, amount, subscription.tierName);
        
      } catch (error) {
        console.error(`Error renewing subscription ${subscription.id}:`, error);
      }
    }
    
    console.log('Subscription renewal job completed');
  } catch (error) {
    console.error('Subscription renewal job failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
