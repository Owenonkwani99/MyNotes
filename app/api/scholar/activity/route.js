import { verifyTokenFromRequest } from '../../../utils/auth';
import prisma from '../../../lib/prisma';

;;

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Check authentication
    const { user, error: authError } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }

    const userId = user.id;
    
    // Check if user is a scholar
    const userRecord = await prisma.user.findUnique({
      where: { id: userId },
      select: { isScholar: true }
    });
    
    if (!userRecord || !userRecord.isScholar) {
      return res.status(403).json({ message: 'User is not a scholar' });
    }
    
    // Get user's notes
    const userNotes = await prisma.note.findMany({
      where: { userId },
      select: { id: true }
    });
    
    const noteIds = userNotes.map(note => note.id);
    
    // Initialize empty arrays for activities
    let downloadsActivity = [];
    let bookmarksActivity = [];
    
    // Get download activity if Download model exists
    try {
      const downloads = await prisma.download.findMany({
        where: {
          noteId: {
            in: noteIds
          }
        },
        include: {
          note: {
            select: {
              id: true,
              title: true,
              courseCode: true
            }
          },
          user: {
            select: {
              id: true,
              username: true,
              userTier: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 10
      });
      
      downloadsActivity = downloads.map(download => ({
        type: 'download',
        noteId: download.noteId,
        userId: download.userId,
        royaltyAmount: download.royaltyAmount,
        createdAt: download.createdAt,
        note: download.note,
        user: download.user
      }));
    } catch (error) {
      console.error('Error fetching downloads:', error);
      // Continue with empty downloads
    }
    
    // Get bookmark activity if Bookmark model exists
    try {
      const bookmarks = await prisma.bookmark.findMany({
        where: {
          noteId: {
            in: noteIds
          }
        },
        include: {
          note: {
            select: {
              id: true,
              title: true,
              courseCode: true
            }
          },
          user: {
            select: {
              id: true,
              username: true,
              userTier: true
            }
          }
        },
        orderBy: {
          createdAt: 'desc'
        },
        take: 10
      });
      
      bookmarksActivity = bookmarks.map(bookmark => ({
        type: 'bookmark',
        noteId: bookmark.noteId,
        userId: bookmark.userId,
        royaltyAmount: bookmark.royaltyAmount,
        createdAt: bookmark.createdAt,
        note: bookmark.note,
        user: bookmark.user
      }));
    } catch (error) {
      console.error('Error fetching bookmarks:', error);
      // Continue with empty bookmarks
    }
    
    // Combine, sort, and limit results
    const activities = [...downloadsActivity, ...bookmarksActivity]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 15);
    
    return res.status(200).json({ activities });
  } catch (error) {
    console.error('Error fetching scholar activity:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}