import { verifyTokenFromRequest } from '../../../utils/auth';
import prisma from '../../../lib/prisma';

;;

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    // Check authentication
    const { user, error: authError } = await verifyTokenFromRequest(req);
    if (!user) {
      return res.status(401).json({ message: 'Unauthorized', error: authError });
    }

    const userId = user.id;
    const { phoneNumber } = req.body;
    
    if (!phoneNumber || phoneNumber.trim().length < 10) {
      return res.status(400).json({ message: 'Valid phone number is required' });
    }
    
    // Check if user is a scholar
    const userRecord = await prisma.user.findUnique({
      where: { id: userId },
      select: { isScholar: true }
    });
    
    if (!userRecord || !userRecord.isScholar) {
      return res.status(403).json({ message: 'User is not a scholar' });
    }
    
    // Calculate pending payment
    // (this should match the calculation in the stats endpoint)
    const userNotes = await prisma.note.findMany({
      where: { userId },
      select: { id: true }
    });
    
    const noteIds = userNotes.map(note => note.id);
    
    // Calculate earnings from downloads
    const downloadEarnings = await prisma.download.aggregate({
      where: {
        noteId: {
          in: noteIds
        }
      },
      _sum: {
        royaltyAmount: true
      }
    });
    
    // Calculate earnings from bookmarks
    const bookmarkEarnings = await prisma.bookmark.aggregate({
      where: {
        noteId: {
          in: noteIds
        }
      },
      _sum: {
        royaltyAmount: true
      }
    });
    
    // Calculate total earnings
    const totalEarnings = (downloadEarnings._sum?.royaltyAmount || 0) + (bookmarkEarnings._sum?.royaltyAmount || 0);
    
    // Get withdrawal history
    const withdrawals = await prisma.paymentRequest.aggregate({
      where: {
        userId,
        status: 'COMPLETED'
      },
      _sum: {
        amount: true
      }
    });
    
    const withdrawnAmount = withdrawals._sum?.amount || 0;
    
    // Calculate pending payment
    const pendingPayment = totalEarnings - withdrawnAmount;
    
    // Check if pending payment meets the minimum threshold
    if (pendingPayment < 500) {
      return res.status(400).json({ 
        message: 'Minimum payment threshold not reached. You need at least Kes. 500 to request a payment.' 
      });
    }
    
    // Check if there's already a pending payment request
    const existingRequest = await prisma.paymentRequest.findFirst({
      where: {
        userId,
        status: 'PENDING'
      }
    });
    
    if (existingRequest) {
      return res.status(400).json({ 
        message: 'You already have a pending payment request. Please wait for it to be processed.' 
      });
    }
    
    // Create a new payment request
    const paymentRequest = await prisma.paymentRequest.create({
      data: {
        userId,
        amount: pendingPayment,
        phoneNumber,
        status: 'PENDING'
      }
    });
    
    // In a real application, you would integrate with M-Pesa API here
    // For now, we'll simulate a successful payment request
    
    return res.status(200).json({ 
      message: 'Payment request submitted successfully',
      requestId: paymentRequest.id,
      amount: pendingPayment
    });
  } catch (error) {
    console.error('Error processing payment request:', error);
    return res.status(500).json({ message: 'Internal server error', error: error.message });
  }
}