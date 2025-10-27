// DEPRECATED: This endpoint has been replaced by presigned URL flow
// Use /api/chat/presign and /api/chat/save-metadata instead

export default async function handler(req, res) {
  return res.status(410).json({ 
    error: 'This endpoint is deprecated. Use presigned URL upload flow instead.',
    migrate_to: {
      step1: 'POST /api/chat/presign',
      step2: 'PUT <presigned_url>',
      step3: 'POST /api/chat/save-metadata'
    }
  });
}