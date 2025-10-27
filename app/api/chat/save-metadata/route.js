import prisma from '../../../lib/prisma';
import { verifyTokenFromRequest } from '../../../utils/auth';

// Function to determine file type
const getFileType = (filename) => {
  const ext = filename.toLowerCase().split('.').pop();
  
  if (ext === 'pdf') {
    return 'pdf';
  } else if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) {
    return 'image';
  } else if (['doc', 'docx'].includes(ext)) {
    return 'document';
  } else {
    return 'other';
  }
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Verify user authentication (Supabase)
    const { user: authUser, error: authError } = await verifyTokenFromRequest(req);
    if (!authUser) {
      return res.status(401).json({ error: 'Unauthorized. Please log in again.', details: authError });
    }
    const user = await prisma.user.findUnique({ where: { id: authUser.id } });
    if (!user) {
      return res.status(404).json({ error: 'User record not found' });
    }

    // Extract metadata from request body
    const { 
      filename, 
      fileUrl, 
      fileKey,
      chatId 
    } = req.body;

    // Validate required fields
    if (!filename || !fileUrl) {
      return res.status(400).json({ error: 'Missing required fields: filename and fileUrl' });
    }

    let finalChatId = chatId;

    // Determine chat ID (create a new chat if needed)
    if (!chatId || chatId === 'new') {
      // Create a new chat
      const newChat = await prisma.chat.create({
        data: {
          userId: user.id,
          title: `Document Chat: ${filename}`
        }
      });
      finalChatId = newChat.id;
    } else {
      // Verify the chat belongs to the user
      const chat = await prisma.chat.findUnique({
        where: { 
          id: chatId,
          userId: user.id 
        }
      });
      
      if (!chat) {
        return res.status(403).json({ error: 'Chat not found or access denied' });
      }
    }

    // Determine file type
    const fileType = getFileType(filename);

    // Save document metadata to database
    const document = await prisma.chatDocument.create({
      data: {
        fileName: filename,
        fileUrl: fileUrl,
        fileType: fileType,
        userId: user.id,
        chatId: finalChatId
      }
    });

    // For now, we'll return basic success response
    // In the future, you might want to extract document content here
    return res.status(200).json({
      success: true,
      fileName: document.fileName,
      fileType: document.fileType,
      fileUrl: document.fileUrl,
      chatId: finalChatId,
      documentContext: null // Could be populated with extracted content
    });
    
  } catch (error) {
    console.error('Chat metadata save error:', error);
    return res.status(500).json({ 
      error: 'An error occurred while saving document metadata',
      details: error.message
    });
  }
}