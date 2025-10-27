import prisma from '@/lib/prisma';
import { FraudDetection } from '@/lib/services/fraudDetection';
import { getServerUser } from '@/lib/auth';

export default async function handler(req, res) {
  try {
    // Authentication check (Supabase)
    const { user: authUser, error: authError } = await getServerUser(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }
    const userId = authUser.id;

    if (req.method !== 'POST') {
      return res.status(405).json({ message: 'Method not allowed' });
    }

    const { noteId, engagementType, duration } = req.body;
    
    if (!noteId || !engagementType) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Get the note and check if it exists
    const note = await prisma.note.findUnique({
      where: { id: noteId },
      select: { id: true, userId: true }
    });

    if (!note) {
      return res.status(404).json({ message: 'Note not found' });
    }

    // Prevent self-engagement (creators shouldn't generate royalties for themselves)
    if (note.userId === userId && ['download', 'bookmark', 'completion'].includes(engagementType)) {
      return res.status(400).json({ message: 'Cannot engage with your own note for royalty purposes' });
    }    // Anti-fraud checks
    const isSpam = await FraudDetection.checkEngagementSpam(userId, noteId, engagementType);
    if (isSpam) {
      await FraudDetection.logSuspiciousActivity(userId, noteId, engagementType, 'Exceeded daily limit');
      return res.status(400).json({ 
        message: 'Too many engagements in a short period. Please try again later.'
      });
    }

    const isSuspiciousPattern = await FraudDetection.detectSuspiciousPattern(userId);
    if (isSuspiciousPattern) {
      await FraudDetection.logSuspiciousActivity(userId, noteId, engagementType, 'Suspicious pattern detected');
      return res.status(400).json({ 
        message: 'Unusual activity detected. Please try again later.'
      });
    }

    // Check for duplicate engagements
    if (engagementType === 'download' || engagementType === 'bookmark') {
      const existingEngagement = await prisma.contentEngagement.findFirst({
        where: {
          noteId,
          userId,
          engagementType,
          createdAt: {
            gte: new Date(Date.now() - 24 * 60 * 60 * 1000)
          }
        }
      });

      if (existingEngagement) {
        return res.status(400).json({ 
          message: `You have already ${engagementType === 'download' ? 'downloaded' : 'bookmarked'} this note recently`
        });
      }
    }

    // Validate engagement
    let validated = false;
    if (engagementType === 'view') {
      validated = await FraudDetection.validateViewDuration(duration);
    } else if (engagementType === 'completion') {
      const startTime = req.body.startTime;
      if (!startTime) {
        return res.status(400).json({ message: 'Start time is required for completion tracking' });
      }
      validated = await FraudDetection.validateCompletion(startTime, new Date());
    } else if (engagementType === 'download' || engagementType === 'bookmark' || 
               engagementType === 'revisit') {
      validated = true;
    }

    // Create engagement record
    const engagement = await prisma.contentEngagement.create({
      data: {
        noteId,
        userId,
        engagementType,
        duration: engagementType === 'view' ? duration : null,
        validated
      }
    });    // If this is a validated engagement and not from the note creator
    if (validated && note.userId !== userId) {
      // Get user tier for royalty calculation
      const engagingUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { userTier: true }
      });      // Calculate royalty using the royalty calculator
      let royaltyAmount = 0;
      try {
        const { calculateRoyaltyAmount, DEFAULT_CONFIG } = require('../../../../lib/royaltyCalculator');
        royaltyAmount = await calculateRoyaltyAmount(engagementType, engagingUser?.userTier || 'Free');
      } catch (error) {
        console.error(`Error calculating royalty for ${engagementType}:`, error);
        
        // Fallback to default config values if calculator fails
        const tierMultiplier = engagingUser?.userTier === 'A Student' ? 1.5 :
                              engagingUser?.userTier === 'B Student' ? 1.0 : 0.5; // Free tier default
        
        // Get the appropriate weight based on engagement type
        let baseAmount = 0;
        switch (engagementType) {
          case 'view':
            baseAmount = 0.5; // Default view weight
            break;
          case 'completion':
            baseAmount = 2.0; // Default completion weight
            break;
          case 'revisit':
            baseAmount = 1.0; // Default revisit weight
            break;
          // Include defaults for all other types (though they should be handled elsewhere)
          case 'download':
            baseAmount = 3.0; // Default download weight
            break;
          case 'bookmark':
            baseAmount = 1.5; // Default bookmark weight
            break;
        }
        
        royaltyAmount = baseAmount * tierMultiplier;
        console.log(`Fallback royalty calculation: ${engagementType} by ${engagingUser?.userTier || 'Free'} = ${royaltyAmount}`);
      }

      // Create immutable royalty event
      await prisma.royaltyEvent.create({
        data: {
          noteId,
          creatorId: note.userId,
          consumerId: userId,
          eventType: engagementType,
          amount: royaltyAmount, // Now calculated based on config weights
          userTierAtTime: engagingUser?.userTier || 'Free',
          validated
        }
      });

      // If applicable, update scholar stats with the calculated royalty
      if (royaltyAmount > 0) {
        try {
          await prisma.scholarStats.update({
            where: { userId: note.userId },
            data: {
              totalEarnings: { increment: royaltyAmount },
              pendingPayment: { increment: royaltyAmount }
            }
          });
        } catch (error) {
          console.error('Error updating scholar stats:', error);
        }
      }

      // Update note metrics
      const updateData = {};
      if (engagementType === 'download' && validated) {
        updateData.validDownloads = { increment: 1 };
      } else if (engagementType === 'view' && validated) {
        updateData.validViews = { increment: 1 };
      } else if (engagementType === 'completion') {
        updateData.validCompletions = { increment: 1 };
      } else if (engagementType === 'revisit') {
        updateData.validRevisits = { increment: 1 };
      }

      if (Object.keys(updateData).length > 0) {
        await prisma.note.update({
          where: { id: noteId },
          data: updateData
        });
      }

      console.log(`Tracked ${engagementType} event for note ${noteId} by user ${userId}`);
    }

    return res.status(201).json({ success: true, engagement });
  } catch (error) {
    console.error('Engagement tracking error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
