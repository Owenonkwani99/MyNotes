import { prisma } from '@/lib/prisma';
import { getServerUser } from '@/lib/auth';

function getIdFromUrl(req) {
  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.split('/');
  return parts[parts.length - 1];
}

export async function DELETE(req) {
  try {
    const { user: authUser, error: authError } = await getServerUser();
    if (!authUser) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error: authError }), { status: 401 });
    }
    const userId = authUser.id;
    const id = getIdFromUrl(req);
    const bookmark = await prisma.bookmark.findFirst({
      where: {
        userId,
        noteId: id
      },
      include: {
        note: {
          select: {
            userId: true
          }
        }
      }
    });
    if (!bookmark) {
      return new Response(JSON.stringify({ message: 'Bookmark not found' }), { status: 404 });
    }
    if (bookmark.note.userId !== userId && bookmark.royaltyAmount > 0) {
      const noteOwner = await prisma.user.findUnique({
        where: { id: bookmark.note.userId },
        select: { isScholar: true }
      });
      if (noteOwner?.isScholar) {
        await prisma.scholarStats.update({
          where: { userId: bookmark.note.userId },
          data: {
            totalEarnings: { decrement: bookmark.royaltyAmount },
            pendingPayment: { decrement: bookmark.royaltyAmount },
            totalBookmarks: { decrement: 1 }
          }
        });
      }
    }
    await prisma.bookmark.delete({
      where: {
        id: bookmark.id
      }
    });
    return new Response(JSON.stringify({ message: 'Bookmark removed successfully' }), { status: 200 });
  } catch (error) {
    console.error('Delete bookmark error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error' }), { status: 500 });
  }
}