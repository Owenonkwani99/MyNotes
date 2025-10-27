import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

export default async function handler(req, res) {
  try {
    // Verify authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }
    const userId = authUser.id;

    // Check if user exists and is a scholar
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, isScholar: true }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Only scholars can access this endpoint
    if (!user.isScholar) {
      return res.status(403).json({ message: 'Forbidden: Scholar access only' });
    }

    // GET: Fetch note metrics
    if (req.method === 'GET') {
      try {
        // First get a count of uploads
        const noteCount = await prisma.note.count({
          where: { userId }
        });

        // If no notes, return empty metrics early
        if (noteCount === 0) {
          return res.status(200).json({ metrics: [] });
        }

        // Get the notes with safe fields
        const notes = await prisma.note.findMany({
          where: { userId },
          select: {
            id: true,
            title: true,
            courseCode: true,
            category: true,
            createdAt: true,
            downloads: true,
            _count: {
              select: {
                bookmarks: true
              }
            }
          },
          orderBy: { createdAt: 'desc' }
        });        // Default weights (not fetching from DB due to issues)
        const weights = {
          downloadWeight: 3.0,
          bookmarkWeight: 1.5,
          completionWeight: 2.0,
          revisitWeight: 1.0
        };
        
        // Attempt to get the royalty config, but use defaults if it fails
        let config = null;
        try {
          // Check if the RoyaltyConfig model exists in the Prisma client
          if (typeof prisma.royaltyConfig?.findFirst === 'function') {
            config = await prisma.royaltyConfig.findFirst();
            if (config) {
              weights.downloadWeight = config.downloadWeight;
              weights.bookmarkWeight = config.bookmarkWeight;
              weights.completionWeight = config.completionWeight;
              weights.revisitWeight = config.revisitWeight;
            }
          }
        } catch (configError) {
          console.error('Error fetching royalty config:', configError);
          // Continue with default weights already set
        }        // Transform the data for frontend
        const metrics = notes.map(note => {
          // Calculate score using available fields (for internal use only)
          const bookmarkCount = note._count.bookmarks || 0;
          const downloadCount = note.downloads || 0;
          
          // Simple score calculation based on available data (not returned to frontend)
          const score = (downloadCount * weights.downloadWeight) + 
                        (bookmarkCount * weights.bookmarkWeight);

          // Return a consistent structure regardless of DB schema
          return {
            id: note.id,
            title: note.title,
            courseCode: note.courseCode,
            category: note.category || 'Unknown',
            downloads: downloadCount,
            validViews: 0, // Default values for fields we don't have yet
            validCompletions: 0,
            validRevisits: 0,
            bookmarks: bookmarkCount,
            createdAt: note.createdAt
          };
        });

        return res.status(200).json({ metrics });
      } catch (innerError) {
        console.error('Error in GET metrics handler:', innerError);
        return res.status(500).json({ 
          message: 'Error fetching note metrics',
          error: innerError.message
        });
      }
    }

    return res.status(405).json({ message: 'Method not allowed' });
  } catch (error) {
    console.error('Note metrics error:', error);
    return res.status(500).json({ 
      message: 'Internal server error', 
      error: error.message
    });
  } finally {
    await prisma.$disconnect();
  }
}
