// lib/services/royalty.js
import { prisma } from '@/lib/prisma';

export async function handleDownloadAndRoyalty(note, userId) {
  // Only increment downloads and royalties if user is not the owner
  if (note.userId === userId) return;

  // Increment downloads
  await prisma.note.update({
    where: { id: note.id },
    data: { downloads: { increment: 1 } }
  });

  // If note owner is a scholar, update their stats
  const noteOwner = await prisma.user.findUnique({
    where: { id: note.userId },
    select: { isScholar: true }
  });
  if (!noteOwner?.isScholar) return;

  // Get user tier for royalty calculation
  const downloadingUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { userTier: true }
  });
  let royaltyAmount = 0;
  try {
    const { calculateRoyaltyAmount } = require('@/lib/royaltyCalculator');
    royaltyAmount = await calculateRoyaltyAmount('download', downloadingUser?.userTier || 'Free');
  } catch (error) {
    // Fallback royalty calculation
    const tierMultiplier = downloadingUser?.userTier === 'A Student' ? 1.5 :
                          downloadingUser?.userTier === 'B Student' ? 1.0 : 0.5;
    const baseAmount = 3.0;
    royaltyAmount = baseAmount * tierMultiplier;
  }
  if (royaltyAmount > 0) {
    await prisma.scholarStats.update({
      where: { userId: note.userId },
      data: {
        totalEarnings: { increment: royaltyAmount },
        pendingPayment: { increment: royaltyAmount },
        totalDownloads: { increment: 1 }
      }
    });
    await prisma.download.create({
      data: {
        userId,
        noteId: note.id,
        royaltyAmount
      }
    });
  }
}
