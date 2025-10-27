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

    if (!user?.role || !['ADMIN', 'SUPER_ADMIN', 'MODERATOR'].includes(user.role)) {
      return res.status(403).json({ message: 'Forbidden: Admin access required' });
    }

    // GET: Fetch current config
    if (req.method === 'GET') {
      const config = await prisma.royaltyConfig.findFirst();
      
      if (!config) {
        // Return default values if no config exists
        return res.status(200).json({
          config: {
            downloadWeight: 3.0,
            bookmarkWeight: 1.5,
            completionWeight: 2.0,
            revisitWeight: 1.0,
            ratingWeight: 0.5,
            poolPercentage: 30.0,
            minValidDownloads: 5,
            minValidViews: 10,
            maxPoolPercentage: 7.0
          }
        });
      }

      return res.status(200).json({ config });
    }
    
    // PUT: Update config
    if (req.method === 'PUT') {
      const {
        downloadWeight,
        bookmarkWeight,
        completionWeight,
        revisitWeight,
        ratingWeight,
        poolPercentage,
        minValidDownloads,
        minValidViews,
        maxPoolPercentage
      } = req.body;

      // Get existing config or create default
      const existingConfig = await prisma.royaltyConfig.findFirst();
      const configId = existingConfig?.id;

      // Update config
      const updatedConfig = await prisma.royaltyConfig.upsert({
        where: { 
          id: configId || 'default-config-id' 
        },
        update: {
          downloadWeight: downloadWeight !== undefined ? downloadWeight : undefined,
          bookmarkWeight: bookmarkWeight !== undefined ? bookmarkWeight : undefined,
          completionWeight: completionWeight !== undefined ? completionWeight : undefined,
          revisitWeight: revisitWeight !== undefined ? revisitWeight : undefined,
          ratingWeight: ratingWeight !== undefined ? ratingWeight : undefined,
          poolPercentage: poolPercentage !== undefined ? poolPercentage : undefined,
          minValidDownloads: minValidDownloads !== undefined ? minValidDownloads : undefined,
          minValidViews: minValidViews !== undefined ? minValidViews : undefined,
          maxPoolPercentage: maxPoolPercentage !== undefined ? maxPoolPercentage : undefined,
          updatedBy: userId
        },
        create: {
          downloadWeight: downloadWeight || 3.0,
          bookmarkWeight: bookmarkWeight || 1.5,
          completionWeight: completionWeight || 2.0,
          revisitWeight: revisitWeight || 1.0,
          ratingWeight: ratingWeight || 0.5,
          poolPercentage: poolPercentage || 30.0,
          minValidDownloads: minValidDownloads || 5,
          minValidViews: minValidViews || 10,
          maxPoolPercentage: maxPoolPercentage || 7.0,
          updatedBy: userId
        }
      });

      return res.status(200).json({ success: true, config: updatedConfig });
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Royalty config error:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
