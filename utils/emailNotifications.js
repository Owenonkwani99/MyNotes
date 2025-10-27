const nodemailer = require('nodemailer');

// Configure email transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.example.com',
  port: parseInt(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

/**
 * Send subscription confirmation email
 * @param {string} to - Recipient email
 * @param {object} subscription - Subscription details
 * @param {object} payment - Payment details
 */
const sendSubscriptionConfirmationEmail = async (to, subscription, payment) => {
  try {
    const formattedStartDate = new Date(subscription.startDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    const formattedEndDate = new Date(subscription.endDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    await transporter.sendMail({
      from: `"MyNotes Support" <${process.env.EMAIL_FROM || 'support@mynotes-ai.com'}>`,
      to,
      subject: `Your ${subscription.tierName} Subscription is Active`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <img src="https://mynotes-ai.com/logo.png" alt="MyNotes Logo" style="max-width: 200px;">
          </div>
          
          <h1 style="color: #333; text-align: center;">Subscription Confirmation</h1>
          
          <p>Thank you for subscribing to MyNotes! Your subscription has been successfully activated.</p>
          
          <div style="background-color: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Subscription Details</h3>
            <ul style="padding-left: 20px;">
              <li><strong>Plan:</strong> ${subscription.tierName}</li>
              <li><strong>Billing Cycle:</strong> ${subscription.billingCycle.charAt(0).toUpperCase() + subscription.billingCycle.slice(1)}</li>
              <li><strong>Start Date:</strong> ${formattedStartDate}</li>
              <li><strong>End Date:</strong> ${formattedEndDate}</li>
              <li><strong>Auto-Renewal:</strong> ${subscription.autoRenew ? 'Enabled' : 'Disabled'}</li>
            </ul>
            
            <h3>Payment Details</h3>
            <ul style="padding-left: 20px;">
              <li><strong>Amount:</strong> KES ${payment.amount}</li>
              <li><strong>Payment Method:</strong> ${payment.method || 'M-Pesa'}</li>
              <li><strong>Transaction ID:</strong> ${payment.transactionId || 'Pending'}</li>
              <li><strong>Date:</strong> ${new Date(payment.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}</li>
            </ul>
          </div>
          
          <p>You now have full access to all the features of your ${subscription.tierName} plan. If you have any questions or need assistance, please don't hesitate to contact our support team.</p>
          
          <div style="text-align: center; margin-top: 40px;">
            <a href="https://mynotes-ai.com/dashboard" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Go to Dashboard</a>
          </div>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} MyNotes. All rights reserved.</p>
          </div>
        </div>
      `
    });
    
    console.log(`Subscription confirmation email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending subscription confirmation email:', error);
    return false;
  }
};

/**
 * Send subscription renewal reminder email
 * @param {string} to - Recipient email
 * @param {object} subscription - Subscription details
 * @param {number} daysRemaining - Days remaining until renewal
 */
const sendRenewalReminderEmail = async (to, subscription, daysRemaining) => {
  try {
    const renewalDate = new Date(subscription.endDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    await transporter.sendMail({
      from: `"MyNotes Support" <${process.env.EMAIL_FROM || 'support@mynotes-ai.com'}>`,
      to,
      subject: `Your MyNotes Subscription Renews in ${daysRemaining} Days`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <img src="https://mynotes-ai.com/logo.png" alt="MyNotes Logo" style="max-width: 200px;">
          </div>
          
          <h1 style="color: #333; text-align: center;">Subscription Renewal Reminder</h1>
          
          <p>This is a friendly reminder that your ${subscription.tierName} subscription will be automatically renewed in ${daysRemaining} days.</p>
          
          <div style="background-color: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Subscription Details</h3>
            <ul style="padding-left: 20px;">
              <li><strong>Plan:</strong> ${subscription.tierName}</li>
              <li><strong>Renewal Date:</strong> ${renewalDate}</li>
              <li><strong>Billing Cycle:</strong> ${subscription.billingCycle.charAt(0).toUpperCase() + subscription.billingCycle.slice(1)}</li>
            </ul>
          </div>
          
          <p>If you wish to make any changes to your subscription, please visit your account dashboard before the renewal date.</p>
          
          <div style="text-align: center; margin-top: 40px;">
            <a href="https://mynotes-ai.com/dashboard/subscription" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Manage Subscription</a>
          </div>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} MyNotes. All rights reserved.</p>
          </div>
        </div>
      `
    });
    
    console.log(`Renewal reminder email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending renewal reminder email:', error);
    return false;
  }
};

/**
 * Send subscription cancellation email
 * @param {string} to - Recipient email
 * @param {object} subscription - Subscription details
 * @param {boolean} immediate - Whether the cancellation is immediate
 */
const sendCancellationEmail = async (to, subscription, immediate) => {
  try {
    const endDate = new Date(subscription.endDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    await transporter.sendMail({
      from: `"MyNotes Support" <${process.env.EMAIL_FROM || 'support@mynotes-ai.com'}>`,
      to,
      subject: `Your MyNotes Subscription Has Been Cancelled`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="text-align: center; margin-bottom: 30px;">
            <img src="https://mynotes-ai.com/logo.png" alt="MyNotes Logo" style="max-width: 200px;">
          </div>
          
          <h1 style="color: #333; text-align: center;">Subscription Cancelled</h1>
          
          <p>We're sorry to see you go. Your ${subscription.tierName} subscription has been cancelled as requested.</p>
          
          <div style="background-color: #f9f9f9; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0;">Cancellation Details</h3>
            <p>${immediate 
              ? 'Your subscription has been cancelled immediately. You have been downgraded to the Free tier.' 
              : `Your subscription will remain active until the end of your current billing period (${endDate}), after which you will be downgraded to the Free tier.`
            }</p>
          </div>
          
          <p>We hope you'll consider rejoining us in the future. If you have any feedback on how we can improve our service, please let us know.</p>
          
          <div style="text-align: center; margin-top: 40px;">
            <a href="https://mynotes-ai.com/dashboard/upgrade" style="background-color: #4CAF50; color: white; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold;">Resubscribe</a>
          </div>
          
          <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #eee; color: #666; font-size: 12px;">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} MyNotes. All rights reserved.</p>
          </div>
        </div>
      `
    });
    
    console.log(`Cancellation email sent to ${to}`);
    return true;
  } catch (error) {
    console.error('Error sending cancellation email:', error);
    return false;
  }
};

module.exports = {
  sendSubscriptionConfirmationEmail,
  sendRenewalReminderEmail,
  sendCancellationEmail
};
