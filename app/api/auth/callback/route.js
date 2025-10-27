import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import prisma from '../../../../lib/prisma';

export async function GET(request) {
  let redirectUrl = '/dashboard';
  const response = NextResponse.redirect(new URL(redirectUrl, request.url));

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookies) => {
          cookies.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  if (!code) {
    console.error('Missing auth code in callback URL');
    return NextResponse.redirect(new URL('/auth/login?error=missing_code', request.url));
  }

  let session = null;
  let exchangeError = null;
  try {
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      exchangeError = error;
      console.error('exchangeCodeForSession error:', error);
    }
    session = data?.session ?? null;
  } catch (err) {
    exchangeError = err;
    console.error('exchangeCodeForSession exception:', err);
  }

  if (!session?.user) {
    if (exchangeError) {
      return new Response(
        JSON.stringify({
          error: 'Failed to exchange code for session',
          details: exchangeError.message || exchangeError,
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return NextResponse.redirect(new URL('/auth/login', request.url));
  }

  const user = session.user;

  try {
    // Prefer Google full_name or name for username, fallback to email prefix
    let usernameCandidate = user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name);
    if (!usernameCandidate) {
      usernameCandidate = user.email.split('@')[0];
    }
    // Remove non-alphanumeric, but keep spaces and dots for display names
    usernameCandidate = usernameCandidate.replace(/[^a-zA-Z0-9 .]/g, '').slice(0, 30);

    await prisma.user.upsert({
      where: { id: user.id },
      update: { 
        email: user.email,
          username: usernameCandidate,
          firstName: user.user_metadata?.full_name || user.user_metadata?.name,
       },
      create: {
        id: user.id,
        email: user.email,
        username: usernameCandidate,
        role: 'USER',
        tier_id: 'free',
      },
    });
  } catch (err) {
    console.error('Upsert error:', err);
  }

  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (dbUser?.role === 'ADMIN' || dbUser?.role === 'SUPER_ADMIN') {
    redirectUrl = '/admin';
    return NextResponse.redirect(new URL(redirectUrl, request.url));
  }

  return response;
}
