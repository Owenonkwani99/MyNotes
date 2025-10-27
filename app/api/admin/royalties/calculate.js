import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

export default async function handler(req, res) {
  try {
    // Admin authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }
    const userId = authUser.id;

    // Check if admin
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { role: true }
    });

    if (!user?.role || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ message: 'Method not allowed' });
    }

    const { periodId } = req.body;
    
    if (!periodId) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // Get royalty period
    const period = await prisma.royaltyPeriod.findUnique({
      where: { id: periodId }
    });

    if (!period) {
      return res.status(404).json({ message: 'Royalty period not found' });
    }

    if (period.status === 'calculating') {
      return res.status(400).json({ message: 'Calculation already in progress for this period' });
    }

    if (period.status === 'paid') {
      return res.status(400).json({ message: 'This period has already been paid out' });
    }

    // Update period status to calculating
    await prisma.royaltyPeriod.update({
      where: { id: periodId },
      data: { status: 'calculating' }
    });

    // Get royalty config
    const config = await prisma.royaltyConfig.findFirst();
    if (!config) {
      return res.status(500).json({ message: 'Royalty configuration not found' });
    }

    // Start and end dates for the period
    const startDate = new Date(period.year, period.month - 1, 1);
    const endDate = new Date(period.year, period.month, 0, 23, 59, 59, 999);

    // Get all validated royalty events for the period
    const royaltyEvents = await prisma.royaltyEvent.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate
        },
        validated: true
      },
      include: {
        note: {
          select: {
            id: true,
            userId: true,
            validDownloads: true,
            validViews: true,
            validCompletions: true,
            validRevisits: true
          }
        }
      }
    });

    // Filter notes that meet minimum requirements and calculate scores
    const notesMetrics = {};
    for (const event of royaltyEvents) {
      const { noteId, eventType, note } = event;
      
      // Skip notes that don't meet minimum requirements
      if (note.validDownloads < config.minValidDownloads || 
          note.validViews < config.minValidViews) {
        continue;
      }
      
      // Initialize note metrics if not exists
      if (!notesMetrics[noteId]) {
        notesMetrics[noteId] = {
          creatorId: note.userId,
          downloads: 0,
          bookmarks: 0,
          completions: 0,
          revisits: 0,
          score: 0
        };
      }
      
      // Increment respective count
      switch(eventType) {
        case 'download':
          notesMetrics[noteId].downloads++;
          break;
        case 'bookmark':
          notesMetrics[noteId].bookmarks++;
          break;
        case 'completion':
          notesMetrics[noteId].completions++;
          break;
        case 'revisit':
          notesMetrics[noteId].revisits++;
          break;
      }
    }

    // Calculate score for each note
    let totalScore = 0;
    for (const noteId in notesMetrics) {
      const metrics = notesMetrics[noteId];
      metrics.score = 
        (metrics.downloads * config.downloadWeight) +
        (metrics.bookmarks * config.bookmarkWeight) +
        (metrics.completions * config.completionWeight) +
        (metrics.revisits * config.revisitWeight);
      totalScore += metrics.score;
    }

    // Group by creator
    const creatorMetrics = {};
    for (const noteId in notesMetrics) {
      const { creatorId, score } = notesMetrics[noteId];
      
      if (!creatorMetrics[creatorId]) {
        creatorMetrics[creatorId] = { totalScore: 0 };
      }
      
      creatorMetrics[creatorId].totalScore += score;
    }

    // Calculate creator earnings
    const creatorEarnings = [];
    if (totalScore > 0) {
      for (const creatorId in creatorMetrics) {
        const { totalScore: creatorScore } = creatorMetrics[creatorId];
        const poolShare = creatorScore / totalScore;
        const earnings = period.totalPool * poolShare;
        
        // Apply max pool percentage cap if needed
        const cappedEarnings = Math.min(earnings, period.totalPool * (config.maxPoolPercentage / 100));
        
        creatorEarnings.push({
          periodId: period.id,
          creatorId,
          totalScore: creatorScore,
          poolShare,
          earnings: cappedEarnings
        });
      }
    }

    // Save creator earnings
    if (creatorEarnings.length > 0) {
      // Clear any existing earnings for this period
      await prisma.creatorEarnings.deleteMany({
        where: { periodId: period.id }
      });
      
      // Create new earnings records
      await prisma.creatorEarnings.createMany({
        data: creatorEarnings
      });
    }

    // Update period status
    await prisma.royaltyPeriod.update({
      where: { id: period.id },
      data: {
        status: 'calculated',
        closedAt: new Date()
      }
    });

    return res.status(200).json({
      success: true,
      periodId: period.id,
      stats: {
        totalCreators: Object.keys(creatorMetrics).length,
        totalNotes: Object.keys(notesMetrics).length,
        totalScore
      }
    });
  } catch (error) {
    console.error('Royalty calculation error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
