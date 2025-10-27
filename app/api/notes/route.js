import { prisma } from '@/lib/prisma';
import { getServerUser } from '@/lib/auth';

export async function GET(req) {
  try {
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const onlyMine = searchParams.get('onlyMine');

    // Build the where clause for the query
    let whereClause = {};

    // Build the base ownership filter
    let ownershipFilter;
    if (onlyMine === 'true') {
      ownershipFilter = { userId };
    } else {
      ownershipFilter = {
        OR: [
          { userId }, // Notes owned by the user
          { isPublic: true } // Public notes
        ]
      };
    }

    // Start with ownership filter
    whereClause = { ...ownershipFilter };

    // Add category filter if provided
    if (category && category !== 'All Notes') {
      whereClause.category = category;
    }

    // Add search filter if provided - combine with existing conditions using AND
    if (search) {
      whereClause = {
        AND: [
          ownershipFilter, // Keep the ownership logic
          {
            OR: [
              { title: { contains: search, mode: 'insensitive' } },
              { excerpt: { contains: search, mode: 'insensitive' } },
              { courseCode: { contains: search, mode: 'insensitive' } }
            ]
          }
        ]
      };

      // Re-add category filter if present
      if (category && category !== 'All Notes') {
        whereClause.AND.push({ category });
      }
    }
    // Fetch notes
    const notes = await prisma.note.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            username: true
          }
        },
        bookmarks: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // Process notes to include full S3 URLs
    const processedNotes = notes.map(note => {
      let processedNote = { ...note };

      // No need to process fileUrl for Vercel Blob as it already provides full URLs
      if (note.fileUrl && !note.fileUrl.startsWith('http')) {
        // Legacy URL handling for old S3 URLs if needed
        processedNote.fileUrl = note.fileUrl.startsWith('/') ? `https:${note.fileUrl}` : note.fileUrl;
      }

      return processedNote;
    });

    return new Response(JSON.stringify({ notes: processedNotes }), { status: 200 });
  } catch (error) {
    console.error('Notes API error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error', error: error.message }), { status: 500 });
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;
    const { title, excerpt, courseCode, category, fileUrl, fileType, isPublic = true } = body;

    // Validate required fields
    if (!title || !courseCode || !category || !fileUrl) {
      return new Response(JSON.stringify({ message: 'Missing required fields' }), { status: 400 });
    }

    // Create the note
    const newNote = await prisma.note.create({
      data: {
        title,
        excerpt,
        courseCode,
        category,
        fileUrl,
        fileType: fileType || 'pdf', // Default to PDF if not specified
        isPublic,
        userId,
        downloads: 0
      }
    });

    // Process the note URL if needed
    let processedNote = { ...newNote };
    if (newNote.fileUrl && !newNote.fileUrl.startsWith('http')) {
      // Legacy URL handling for old S3 URLs if needed
      processedNote.fileUrl = newNote.fileUrl.startsWith('/') ? `https:${newNote.fileUrl}` : newNote.fileUrl;
    }

    return new Response(JSON.stringify({ note: processedNote }), { status: 201 });
  } catch (error) {
    console.error('Notes API error:', error);
    return new Response(JSON.stringify({ message: 'Internal server error', error: error.message }), { status: 500 });
  }
}