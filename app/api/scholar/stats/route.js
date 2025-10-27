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
    
    // Get scholar statistics
    const userNotes = await prisma.note.findMany({
      where: { userId }
    });
    
    const documentsUploaded = userNotes.length;
    
    // If user has no notes, return zeros for all stats
    if (documentsUploaded === 0) {
      const updatedStats = await prisma.scholarStats.upsert({
        where: { userId },
        update: {
          totalEarnings: 0,
          pendingPayment: 0,
          totalDownloads: 0,
          totalBookmarks: 0,
          documentsUploaded: 0
        },
        create: {
          userId,
          totalEarnings: 0,
          pendingPayment: 0,
          totalDownloads: 0,
          totalBookmarks: 0,
          documentsUploaded: 0
        }
      });
      
      return res.status(200).json(updatedStats);
    }
    
    const noteIds = userNotes.map(note => note.id);
    
    // Count downloads
    let downloads = 0;
    try {
      downloads = await prisma.download.count({
        where: {
          noteId: {
            in: noteIds
          }
        }
      });
    } catch (error) {
      console.error('Error counting downloads:', error);
      // Continue with downloads = 0
    }
    
    // Count bookmarks
    let bookmarks = 0;
    try {
      bookmarks = await prisma.bookmark.count({
        where: {
          noteId: {
            in: noteIds
          }
        }
      });
    } catch (error) {
      console.error('Error counting bookmarks:', error);
      // Continue with bookmarks = 0
    }
    
    // Calculate earnings from downloads
    let downloadEarnings = { _sum: { royaltyAmount: null } };
    try {
      downloadEarnings = await prisma.download.aggregate({
        where: {
          noteId: {
            in: noteIds
          }
        },
        _sum: {
          royaltyAmount: true
        }
      });
      
      console.log('Download earnings:', downloadEarnings);
    } catch (error) {
      console.error('Error calculating download earnings:', error);
      // Continue with default value
    }
    
    // Calculate earnings from bookmarks
    let bookmarkEarnings = { _sum: { royaltyAmount: null } };
    try {
      bookmarkEarnings = await prisma.bookmark.aggregate({
        where: {
          noteId: {
            in: noteIds
          }
        },
        _sum: {
          royaltyAmount: true
        }
      });
      
      console.log('Bookmark earnings:', bookmarkEarnings);
    } catch (error) {
      console.error('Error calculating bookmark earnings:', error);
      // Continue with default value
    }
    
    // Calculate total earnings
    const totalEarnings = (downloadEarnings._sum?.royaltyAmount || 0) + (bookmarkEarnings._sum?.royaltyAmount || 0);
    console.log('Total earnings:', totalEarnings);
    
    // Get withdrawal history
    let withdrawals = { _sum: { amount: null } };
    try {
      withdrawals = await prisma.paymentRequest.aggregate({
        where: {
          userId,
          status: 'COMPLETED'
        },
        _sum: {
          amount: true
        }
      });
    } catch (error) {
      console.error('Error calculating withdrawals:', error);
      // Continue with default value
    }
    
    const withdrawnAmount = withdrawals._sum?.amount || 0;
    
    // Calculate pending payment
    const pendingPayment = totalEarnings - withdrawnAmount;
    
    // Update scholar stats
    const updatedStats = await prisma.scholarStats.upsert({
      where: { userId },
      update: {
        totalEarnings,
        pendingPayment,
        totalDownloads: downloads,
        totalBookmarks: bookmarks,
        documentsUploaded
      },
      create: {
        userId,
        totalEarnings,
        pendingPayment,
        totalDownloads: downloads,
        totalBookmarks: bookmarks,
        documentsUploaded
      }
    });
    
    return res.status(200).json(updatedStats);
  } catch (error) {
    console.error('Error fetching scholar stats:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
} 