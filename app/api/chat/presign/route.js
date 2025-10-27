import { generatePresignedPutUrl, getPublicUrl, generateFileKey, validateFileType } from '../../../utils/r2';
import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Verify user authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Unauthorized. Please log in again.', details: authError });
    }

    // Check if user has hit their upload limit
    const userUploads = await prisma.chatDocument.count({
      where: { userId: authUser.id }
    });
    
    // Define max uploads based on tier
  const dbUser = await prisma.user.findUnique({ where: { id: authUser.id }, include: { Tier: true } });
  const tierName = dbUser?.Tier?.name || 'Free';
  const maxUploads = tierName === 'A Student' ? 30 : tierName === 'B Student' ? 10 : 5;
    
    if (userUploads >= maxUploads) {
      return res.status(403).json({ 
        error: `You have reached your upload limit of ${maxUploads} documents for your current tier.`
      });
    }

    // Extract file metadata from request body
    const { filename, contentType, fileSize, chatId } = req.body;

    // Validate required fields
    if (!filename || !contentType) {
      return res.status(400).json({ 
        error: 'Missing required fields: filename and contentType' 
      });
    }

    // Validate file size (10MB limit)
    const maxFileSize = 10 * 1024 * 1024; // 10MB
    if (fileSize && fileSize > maxFileSize) {
      return res.status(400).json({ 
        error: `File size exceeds limit. Maximum allowed: ${maxFileSize / (1024 * 1024)}MB` 
      });
    }

    // Validate file type for chat documents
    const allowedTypes = [
      'application/pdf', 
      'image/jpeg', 
      'image/png', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (!validateFileType(contentType, allowedTypes)) {
      return res.status(400).json({ 
        error: 'File type not supported',
        allowedTypes 
      });
    }

    // Generate unique file key for chat documents
  const fileKey = generateFileKey(authUser.id, filename, 'chat-documents');

    // Generate presigned PUT URL (expires in 5 minutes)
    const presignedUrl = await generatePresignedPutUrl(fileKey, contentType, 300);

    // Generate the public URL that will be saved in database
    const publicUrl = getPublicUrl(fileKey);

    // Return presigned URL and metadata to client
    return res.status(200).json({
      presignedUrl,
      publicUrl,
      fileKey,
      chatId: chatId || 'new',
      expiresIn: 300, // 5 minutes
    });

  } catch (error) {
    console.error('Chat presign URL error:', error);
    return res.status(500).json({ 
      error: 'Error generating upload URL',
      details: error.message 
    });
  }
}