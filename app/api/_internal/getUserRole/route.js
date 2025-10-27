// pages/api/_internal/get-user-role.js
import { getSupabaseServerClient } from '@supabase/ssr';
import prisma from '../../../../lib/prisma';

export default async function handler(req, res) {
  // Only allow same-origin internal calls (minimal protection)
  const origin = req.headers.origin || req.headers.referer || '';
  // optionally verify origin if needed

  // Use server supabase client to validate cookie/session and get user id
  const supabase = getSupabaseServerClient({ req, res });
  const { data } = await supabase.auth.getSession();
  const session = data?.session ?? null;

  const userId = req.query.userId || session?.user?.id;
  if (!userId) return res.status(401).json({ error: 'No userId' });

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, tier: true },
    });

    if (!dbUser) return res.status(404).json({ error: 'not_found' });

    return res.status(200).json({ role: dbUser.role, tier: dbUser.tier });
  } catch (err) {
    console.error('internal get-user-role error', err);
    return res.status(500).json({ error: 'server_error' });
  }
}
