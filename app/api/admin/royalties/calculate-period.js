import prisma from '../../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../../utils/auth';

export default async function handler(req, res) {
  try {
    // Admin authentication and permission check (Supabase)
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

    if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // GET: List all periods
    if (req.method === 'GET') {
      const periods = await prisma.royaltyPeriod.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              creatorEarnings: true
            }
          }
        }
      });
      
      return res.status(200).json({ periods });
    }

    // POST: Create and calculate new period
    if (req.method === 'POST') {
      const { month, year, totalPool } = req.body;
      
      if (!month || !year || !totalPool) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Create or update the royalty period
      const period = await prisma.royaltyPeriod.upsert({
        where: {
          month_year: {
            month,
            year
          }
        },
        update: {
          totalPool,
          status: 'calculating'
        },
        create: {
          month,
          year,
          totalPool,
          status: 'calculating'
        }
      });

      // Get royalty config
      const config = await prisma.royaltyConfig.findFirst();
      if (!config) {
        return res.status(500).json({ message: 'Royalty configuration not found' });
      }

      // Start and end dates for the period
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0, 23, 59, 59, 999);

      // Get all royalty events for the period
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
              validViews: true
            }
          }
        }
      });

      // Filter notes that meet minimum requirements
      const notesMetrics = {};
      royaltyEvents.forEach(event => {
        const { noteId, eventType, note } = event;
        
        // Skip notes that don't meet minimum requirements
        if (note.validDownloads < config.minValidDownloads || 
            note.validViews < config.minValidViews) {
          return;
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
      });

      // Calculate score for each note
      let totalScore = 0;
      Object.keys(notesMetrics).forEach(noteId => {
        const metrics = notesMetrics[noteId];
        metrics.score = 
          (metrics.downloads * config.downloadWeight) +
          (metrics.bookmarks * config.bookmarkWeight) +
          (metrics.completions * config.completionWeight) +
          (metrics.revisits * config.revisitWeight);
        totalScore += metrics.score;
      });

      // Group by creator
      const creatorMetrics = {};
      Object.keys(notesMetrics).forEach(noteId => {
        const { creatorId, score } = notesMetrics[noteId];
        
        if (!creatorMetrics[creatorId]) {
          creatorMetrics[creatorId] = { totalScore: 0 };
        }
        
        creatorMetrics[creatorId].totalScore += score;
      });

      // Calculate creator earnings
      const creatorEarnings = [];
      Object.keys(creatorMetrics).forEach(creatorId => {
        const { totalScore: creatorScore } = creatorMetrics[creatorId];
        const poolShare = totalScore > 0 ? creatorScore / totalScore : 0;
        const earnings = totalPool * poolShare;
        
        // Apply max pool percentage cap if needed
        const cappedEarnings = Math.min(earnings, totalPool * (config.maxPoolPercentage / 100));
        
        creatorEarnings.push({
          periodId: period.id,
          creatorId,
          totalScore: creatorScore,
          poolShare,
          earnings: cappedEarnings
        });
      });

      // Save creator earnings
      if (creatorEarnings.length > 0) {
        // Delete any existing earnings for this period first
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

      // Update the note totalScore values for each note
      for (const noteId in notesMetrics) {
        await prisma.note.update({
          where: { id: noteId },
          data: { totalScore: notesMetrics[noteId].score }
        });
      }

      return res.status(200).json({
        success: true,
        period,
        stats: {
          totalCreators: Object.keys(creatorMetrics).length,
          totalNotes: Object.keys(notesMetrics).length,
          totalScore
        }
      });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Royalty calculation error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
