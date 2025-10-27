
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

// Initialize R2 S3-compatible client

export const r2Client = new S3Client({
  region: 'auto', // R2 uses 'auto' as region
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

/**
 * Generate a presigned PUT URL for R2 upload
 * @param {string} key - The object key (file path) in R2
 * @param {string} contentType - MIME type of the file
 * @param {number} expiresIn - Expiration time in seconds (default: 300 = 5 minutes)
 * @returns {Promise<string>} - Presigned PUT URL
 */
export async function generatePresignedPutUrl(key, contentType, expiresIn = 300) {
  try {
    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET,
      Key: key,
      ContentType: contentType,
    });

    const presignedUrl = await getSignedUrl(r2Client, command, {
      expiresIn, // URL expires in 5 minutes by default
    });

    return presignedUrl;
  } catch (error) {
    console.error('Error generating presigned URL:', error);
    throw new Error(`Failed to generate presigned URL: ${error.message}`);
  }
}

/**
 * Generate the public URL for an uploaded file
 * @param {string} key - The object key (file path) in R2
 * @returns {string} - Public URL for the file
 */
export function getPublicUrl(key) {
  // Use custom domain if available, otherwise construct from R2 endpoint
  const baseUrl = process.env.R2_PUBLIC_URL || process.env.R2_ENDPOINT;
  return `${baseUrl}/${key}`;
}

/**
 * Generate a unique file key for R2 storage
 * @param {string} userId - User ID
 * @param {string} filename - Original filename
 * @param {string} folder - Folder prefix (e.g., 'notes', 'chat-documents')
 * @returns {string} - Unique file key
 */
export function generateFileKey(userId, filename, folder = 'notes') {
  const timestamp = Date.now();
  const randomSuffix = Math.random().toString(36).substring(2, 8);
  const sanitizedFilename = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${folder}/${userId}/${timestamp}-${randomSuffix}-${sanitizedFilename}`;
}

/**
 * Validate file type against allowed types
 * @param {string} mimeType - MIME type of the file
 * @param {string[]} allowedTypes - Array of allowed MIME types
 * @returns {boolean} - Whether file type is allowed
 */
export function validateFileType(mimeType, allowedTypes = []) {
  const defaultAllowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ];
  
  const typesToCheck = allowedTypes.length > 0 ? allowedTypes : defaultAllowedTypes;
  return typesToCheck.includes(mimeType);
}

