import { 
  generatePresignedPutUrl, 
  getPublicUrl, 
  generateFileKey, 
  validateFileType 
} from '@/utils/r2';
import { getServerUser } from '@/lib/auth';

export async function POST(req) {
  try {
    const body = await req.json();
    const { user, error } = await getServerUser();
    if (!user) {
      return new Response(JSON.stringify({ message: 'Unauthorized', error }), { status: 401 });
    }
    const userId = user.id;

    // Extract file metadata from request body
    const { filename, contentType, fileSize } = body;

    // Validate required fields
    if (!filename || !contentType) {
      return new Response(JSON.stringify({ message: 'Missing required fields: filename and contentType' }), { status: 400 });
    }

    // Validate file size (5MB limit)
    const maxFileSize = 5 * 1024 * 1024; // 5MB
    if (fileSize && fileSize > maxFileSize) {
      return new Response(JSON.stringify({ message: `File size exceeds limit. Maximum allowed: ${maxFileSize / (1024 * 1024)}MB` }), { status: 400 });
    }

    // Validate file type (only PDF for notes)
    const allowedTypes = ['application/pdf'];
    if (!validateFileType(contentType, allowedTypes)) {
      return new Response(JSON.stringify({ message: 'Invalid file type. Only PDF files are allowed for notes.', allowedTypes }), { status: 400 });
    }

    // Generate unique file key
    const fileKey = generateFileKey(userId, filename, 'notes');

    // Generate presigned PUT URL (expires in 5 minutes)
    const presignedUrl = await generatePresignedPutUrl(fileKey, contentType, 300);

    // Generate the public URL that will be saved in database
    const publicUrl = getPublicUrl(fileKey);

    // Return both URLs to client
    return new Response(JSON.stringify({
      presignedUrl,
      publicUrl,
      fileKey,
      expiresIn: 300, // 5 minutes
    }), { status: 200 });

  } catch (error) {
    console.error('Presign URL error:', error);
    return new Response(JSON.stringify({ message: 'Error generating upload URL', error: error.message }), { status: 500 });
  }
}