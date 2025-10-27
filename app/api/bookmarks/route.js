import { prisma } from '@/lib/prisma';
import { getServerUser } from '@/lib/auth';

export async function GET(_req) {
  try {
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId },
      include: {
        note: {
          select: {
            id: true,
            title: true,
            excerpt: true,
            courseCode: true,
            category: true,
            type: true,
            fileUrl: true,
            createdAt: true,
            user: {
              select: {
                username: true
              }
            }
          }
        }
      }
    });
    return new Response(JSON.stringify({ bookmarks }), { status: 200 });
  } catch (error) {
    console.error('Bookmark error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error' }), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;
    const body = await req.json();
    const { noteId } = body;
    if (!noteId) {
      return new Response(JSON.stringify({ message: 'Note ID is required' }), { status: 400 });
    }
    const note = await prisma.note.findUnique({ where: { id: noteId } });
    if (!note) {
      return new Response(JSON.stringify({ message: 'Note not found' }), { status: 404 });
    }
    const existingBookmark = await prisma.bookmark.findFirst({
      where: {
        userId,
        noteId
      }
    });
    if (existingBookmark) {
      return new Response(JSON.stringify({ message: 'Note is already bookmarked' }), { status: 400 });
    }
    let royaltyAmount = 0;
    if (note.userId !== userId) {
      const bookmarkingUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { userTier: true }
      });
      try {
        const { calculateRoyaltyAmount, DEFAULT_CONFIG } = require('../../../lib/royaltyCalculator');
        royaltyAmount = await calculateRoyaltyAmount('bookmark', bookmarkingUser?.userTier || 'Free');
      } catch (error) {
        console.error('Error calculating royalty for bookmark:', error);
        const tierMultiplier = bookmarkingUser?.userTier === 'A Student' ? 1.5 :
                              bookmarkingUser?.userTier === 'B Student' ? 1.0 : 0.5;
        const baseAmount = 1.5;
        royaltyAmount = baseAmount * tierMultiplier;
      }
    }
    const bookmark = await prisma.bookmark.create({
      data: {
        userId,
        noteId,
        royaltyAmount
      }
    });
    if (note.userId !== userId) {
      const noteOwner = await prisma.user.findUnique({
        where: { id: note.userId },
        select: { isScholar: true }
      });
      if (noteOwner?.isScholar && royaltyAmount > 0) {
        await prisma.scholarStats.update({
          where: { userId: note.userId },
          data: {
            totalEarnings: { increment: royaltyAmount },
            pendingPayment: { increment: royaltyAmount },
            totalBookmarks: { increment: 1 }
          }
        });
      }
    }
    return new Response(JSON.stringify({ bookmark }), { status: 201 });
  } catch (error) {
    console.error('Bookmark error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error' }), { status: 500 });
  }
}