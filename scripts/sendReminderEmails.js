/**
 * Subscription Renewal Reminder Email Script
 * 
 * This script sends reminder emails to users whose subscriptions are about to expire.
 * It should be run daily via a cron job or similar scheduling mechanism.
 * 
 * Usage: node scripts/sendReminderEmails.js
 */

const { PrismaClient } = require('@prisma/client');
const { sendRenewalReminderEmail } = require('../utils/emailNotifications');

const prisma = new PrismaClient();

// Days before expiration to send reminders
const REMINDER_DAYS = [7, 3, 1];

async function main() {
  console.log('Starting subscription reminder email job...');
  
  try {
    for (const daysRemaining of REMINDER_DAYS) {
      // Calculate the target date
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + daysRemaining);
      
      // Find subscriptions that expire on the target date
      const expiringSubscriptions = await prisma.subscription.findMany({
        where: {
          isActive: true,
          autoRenew: true,
          endDate: {
            gte: new Date(targetDate.setHours(0, 0, 0, 0)),
            lt: new Date(targetDate.setHours(23, 59, 59, 999))
          }
        },
        include: {
          user: true
        }
      });
      
      console.log(`Found ${expiringSubscriptions.length} subscriptions expiring in ${daysRemaining} days`);
      
      // Send reminder emails
      for (const subscription of expiringSubscriptions) {
        if (subscription.user && subscription.user.email) {
          try {
            await sendRenewalReminderEmail(subscription.user.email, subscription, daysRemaining);
            console.log(`Sent ${daysRemaining}-day reminder to ${subscription.user.email}`);
          } catch (error) {
            console.error(`Failed to send reminder email to ${subscription.user.email}:`, error);
          }
        }
      }
    }
    
    console.log('Reminder email job completed');
  } catch (error) {
    console.error('Reminder email job failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
