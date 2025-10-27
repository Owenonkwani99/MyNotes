// app/notes/[id]/page.jsx
import NoteModal from '@/components/dashboard/NoteModal';
import { getServerUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import loadingStyles from '@/assets/styles/dashboard/loading.module.css';

export default async function NotePage({ params }) {
  const { user } = await getServerUser();
  if (!user) {
    return (
      <div className={loadingStyles['dashboard-error']}>
        <p>You must be logged in to view this note.</p>
        <a href="/auth/login">Go to Login</a>
      </div>
    );
  }

  const userTier =
    user?.Tier?.name ||
    user?.tier?.name ||
    user?.tier_id ||
    user?.userTier ||
    user?.tier ||
    'Free';

  // SSR: Fetch note directly from DB
  let note = null;
  try {
    note = await prisma.note.findUnique({
      where: { id: params.id },
      include: { user: { select: { username: true } } }
    });
  } catch (err) {
    console.error('Failed to load note:', err);
  }

  if (!note) {
    return (
      <div className={loadingStyles['dashboard-error']}>
        <p>Note not found or failed to load.<br />
        <span style={{color:'red'}}>DEBUG: params.id = {params.id}</span></p>
        <a href="/dashboard/notes">Back to Notes</a>
      </div>
    );
  }

    // Convert all Date fields to ISO strings for serialization
    const safeNote = {
      ...note,
      createdAt: note.createdAt?.toISOString?.() || note.createdAt,
      updatedAt: note.updatedAt?.toISOString?.() || note.updatedAt,
      // Add other date fields if present
    };
  return (
    <NoteModal
      note={safeNote}
      isStandalonePage={true}
      isPdfPreloaded={true}
  // ...existing code...
    />
  );
}
