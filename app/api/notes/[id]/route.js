import { prisma } from '@/lib/prisma';
import { getServerUser } from '@/lib/auth';
import { handleDownloadAndRoyalty } from '@/lib/services/royalty';

function getIdFromUrl(req) {
  // Next.js App Router: extract [id] from the URL
  const url = new URL(req.url, 'http://localhost');
  const parts = url.pathname.split('/');
  return parts[parts.length - 1];
}

export async function GET(req) {
  try {
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), { status: 401 });
    }
    const userId = user.id;
    const id = getIdFromUrl(req);
    const note = await prisma.note.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            username: true
          }
        }
      }
    });
    if (!note) {
      return new Response(JSON.stringify({ message: 'Note not found' }), { status: 404 });
    }
    await handleDownloadAndRoyalty(note, userId);
    return new Response(JSON.stringify({ note }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ message: 'Server error' }), { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;
    const id = getIdFromUrl(req);
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) {
      return new Response(JSON.stringify({ message: 'Note not found' }), { status: 404 });
    }
    if (note.userId !== userId) {
      return new Response(JSON.stringify({ message: 'Forbidden' }), { status: 403 });
    }
    // Cascade delete related records
    let relatedBookmarks = 0;
    let relatedDownloads = 0;
    let relatedEngagements = 0;
    let relatedRoyaltyEvents = 0;
    try {
      relatedBookmarks = await prisma.bookmark.count({ where: { noteId: id } });
    } catch (countError) {
      console.error('Error counting bookmarks:', countError);
    }
    try {
      relatedDownloads = await prisma.download.count({ where: { noteId: id } });
    } catch (countError) {
      console.error('Error counting downloads:', countError);
    }
    try {
      relatedEngagements = await prisma.contentEngagement.count({ where: { noteId: id } });
    } catch (countError) {
      console.error('Error counting engagements:', countError);
    }
    try {
      relatedRoyaltyEvents = await prisma.royaltyEvent.count({ where: { noteId: id } });
    } catch (countError) {
      console.error('Error counting royalty events:', countError);
    }
    await prisma.$transaction(async (tx) => {
      if (relatedBookmarks > 0) {
        await tx.bookmark.deleteMany({ where: { noteId: id } });
      }
      if (relatedDownloads > 0) {
        await tx.download.deleteMany({ where: { noteId: id } });
      }
      if (relatedEngagements > 0) {
        await tx.contentEngagement.deleteMany({ where: { noteId: id } });
      }
      if (relatedRoyaltyEvents > 0) {
        await tx.royaltyEvent.deleteMany({ where: { noteId: id } });
      }
      if (note.fileUrl) {
        try {
          if (note.fileUrl.startsWith('http')) {
            const { del } = require("@vercel/blob");
            await del(note.fileUrl);
          }
        } catch (deleteError) {
          console.error('Error deleting file from storage:', deleteError);
        }
      }
      await tx.note.delete({ where: { id } });
    });
    return new Response(JSON.stringify({ message: 'Note and all related records deleted successfully' }), { status: 200 });
  } catch (error) {
    console.error('Note API error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error' }), { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;
    const id = getIdFromUrl(req);
    const note = await prisma.note.findUnique({ where: { id } });
    if (!note) {
      return new Response(JSON.stringify({ message: 'Note not found' }), { status: 404 });
    }
    if (note.userId !== userId) {
      return new Response(JSON.stringify({ message: 'Forbidden' }), { status: 403 });
    }
    const body = await req.json();
    const { title, excerpt, courseCode, category, isPublic } = body;
    const updatedNote = await prisma.note.update({
      where: { id },
      data: {
        title,
        excerpt,
        courseCode,
        category,
        isPublic
      }
    });
    let fullUpdatedNote = { ...updatedNote };
    return new Response(JSON.stringify({ note: fullUpdatedNote }), { status: 200 });
  } catch (error) {
    console.error('Note API error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error' }), { status: 500 });
  }
}
