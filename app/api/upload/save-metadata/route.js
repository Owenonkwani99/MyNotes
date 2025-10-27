import { prisma } from '@/lib/prisma';
import { getServerUser } from '@/lib/auth';


export async function POST(req) {
  try {
    const body = await req.json();
    // Verify authentication using Supabase helper
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;

    // Extract metadata from request body
    const { 
      title, 
      courseCode, 
      category, 
      excerpt, 
      fileUrl, 
      fileKey,
      isPublic = true 
    } = body;

    // Validate required fields
    if (!title || !courseCode || !category || !fileUrl) {
      return new Response(JSON.stringify({ message: 'Missing required fields' }), { status: 400 });
    }

    // Create the note in database
    const note = await prisma.note.create({
      data: {
        title,
        excerpt: excerpt || '',
        courseCode,
        category,
        type: 'pdf',
        fileUrl,
        isPublic,
        userId,
        content: '',
        downloads: 0
      },
    });

    // If user is a scholar, update scholar stats
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: { isScholar: true },
      });

      if (user?.isScholar) {
        await prisma.scholarStats.update({
          where: { userId },
          data: {
            documentsUploaded: {
              increment: 1
            }
          }
        });
      }
    } catch (scholarError) {
      // Log error but don't fail the request
      console.error('Error updating scholar stats:', scholarError);
    }

    return new Response(JSON.stringify({
      message: 'Note uploaded successfully',
      note,
    }), { status: 201 });

  } catch (error) {
    console.error('Save metadata error:', error);
    return new Response(JSON.stringify({
      message: 'Error saving note metadata',
      error: error.message
    }), { status: 500 });
  }
}