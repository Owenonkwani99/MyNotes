import prisma from '../prisma';

const ENGAGEMENT_THRESHOLDS = {
  MAX_DOWNLOADS_PER_DAY: 50,
  MAX_VIEWS_PER_DAY: 100,
  MAX_BOOKMARKS_PER_DAY: 30,
  SUSPICIOUS_VIEW_DURATION_SECONDS: 3,
  MIN_COMPLETION_TIME_SECONDS: 30,
};

export class FraudDetection {
  static async checkEngagementSpam(userId, noteId, engagementType) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyCount = await prisma.contentEngagement.count({
      where: {
        userId,
        createdAt: {
          gte: today,
        },
        type: engagementType,
      },
    });

    const threshold = ENGAGEMENT_THRESHOLDS[`MAX_${engagementType.toUpperCase()}_PER_DAY`];
    return dailyCount >= threshold;
  }

  static async validateViewDuration(duration) {
    return duration >= ENGAGEMENT_THRESHOLDS.SUSPICIOUS_VIEW_DURATION_SECONDS;
  }

  static async validateCompletion(startTime, endTime) {
    const durationSeconds = (endTime - new Date(startTime)) / 1000;
    return durationSeconds >= ENGAGEMENT_THRESHOLDS.MIN_COMPLETION_TIME_SECONDS;
  }

  static async detectSuspiciousPattern(userId) {
    const last24Hours = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Check for rapid-fire engagements
    const recentEngagements = await prisma.contentEngagement.findMany({
      where: {
        userId,
        createdAt: {
          gte: last24Hours,
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    if (recentEngagements.length < 2) return false;

    // Check for suspiciously rapid engagements (less than 5 seconds apart)
    for (let i = 1; i < recentEngagements.length; i++) {
      const timeDiff = recentEngagements[i].createdAt - recentEngagements[i-1].createdAt;
      if (timeDiff < 5000) { // 5 seconds in milliseconds
        return true;
      }
    }

    return false;
  }

  static async logSuspiciousActivity(userId, noteId, engagementType, reason) {
    await prisma.adminLog.create({
      data: {
        type: 'SUSPICIOUS_ACTIVITY',
        userId,
        noteId,
        details: JSON.stringify({
          engagementType,
          reason,
          timestamp: new Date(),
        }),
      },
    });
  }
}
