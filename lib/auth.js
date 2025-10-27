// lib/auth.js
import { createServerClient } from '@supabase/ssr';
import prisma from './prisma';

/**
 * getServerUser()
 * Retrieves the authenticated user session (SSR-safe)
 * and fetches their full DB profile (role, tier, etc.)
 *
 * Works in App Router: route handlers, server actions, layouts, etc.
 */
export async function getServerUser() {
  try {
    let cookieStore;
    try {
      const { cookies } = require('next/headers');
      const cookieApi = cookies();
      cookieStore = {
        get(name) { return cookieApi.get(name)?.value; },
        set(name, value, options) { cookieApi.set(name, value, options); },
        remove(name, options) { cookieApi.delete(name, options); }
      };
    } catch (e) {
      cookieStore = {
        get: () => undefined,
        set: () => {},
        remove: () => {}
      };
    }

    // Initialize Supabase server client with explicit keys (required by SSR)
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { cookies: cookieStore }
    );

    // Get secure authenticated user
    const { data, error } = await supabase.auth.getUser();
    if (error) {/* silent */}

    const userObj = data?.user || null;
    if (!userObj?.id) return { session: null, user: null };

    // Fetch full user record from Prisma
    const dbUser = await prisma.user.findUnique({
      where: { id: userObj.id },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        Tier: { select: { name: true } },
      },
    });

    // Merge DB user and Supabase user fields for robustness
    // Always provide at least id and email from Supabase auth
    let mergedUser = null;
    // Prefer dbUser.username, then Google name/full_name, then email
    const displayName =
      dbUser?.username ||
      userObj?.user_metadata?.name ||
      userObj?.user_metadata?.full_name ||
      dbUser?.email ||
      userObj?.email ||
      'User';
    if (dbUser) {
      mergedUser = {
        ...dbUser,
        // Fallback to Supabase email if DB email is missing
        email: dbUser.email || userObj.email || null,
        // Fallback to Supabase id if DB id is missing (shouldn't happen)
        id: dbUser.id || userObj.id,
        tier: dbUser.Tier?.name || 'Free',
        displayName,
      };
    } else {
      // No DB user, fallback to Supabase auth user fields
      mergedUser = {
        id: userObj.id,
        email: userObj.email || null,
        username: null,
        role: null,
        tier: 'Free',
        displayName,
      };
    }

    return {
      session: { user: userObj },
      user: mergedUser,
    };
  } catch (err) {
    console.error('getServerUser() failed:', err);
    return { session: null, user: null };
  }
}

/**
 * requireRole()
 * Lightweight helper for API route handlers or server components
 * Blocks unauthorized users (401) or forbidden roles (403)
 */
export async function requireRole(allowedRoles = []) {
  const { session, user } = await getServerUser();

  if (!session || !user) {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    };
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return {
      ok: false,
      response: new Response(JSON.stringify({ error: 'Forbidden' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }),
    };
  }

  return { ok: true, session, user };
}
