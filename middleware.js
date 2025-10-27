// middleware.js
import { NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';



export async function middleware(req) {
  const res = NextResponse.next();
  // Construct cookies object for createServerClient
  const cookies = {
    getAll: () => {
      // NextRequest.cookies.getAll() returns an array of { name, value }
      return req.cookies.getAll();
    },
    setAll: (cookies) => {
      // Set cookies on the response
      cookies.forEach(({ name, value, options }) => {
        res.cookies.set(name, value, options);
      });
    },
  };
  // Create the Supabase server client for middleware
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    { cookies }
  );
  // get session (cookie-backed)
  const { data } = await supabase.auth.getSession();
  const session = data?.session ?? null;
  const path = req.nextUrl.pathname;

  // 1) Protect /dashboard/* — redirect to login if no session
  if (path.startsWith('/dashboard')) {
    if (!session) {
      const redirectTo = '/auth/login';
      const url = req.nextUrl.clone();
      url.pathname = redirectTo;
      url.searchParams.set('redirectedFrom', path);
      return NextResponse.redirect(url);
    }
    // allow dashboard for any logged-in user
    return res;
  }

  // 2) Protect /admin/* — require admin role
  if (path.startsWith('/admin')) {
    if (!session) {
      const url = req.nextUrl.clone();
      url.pathname = '/auth/login';
      url.searchParams.set('redirectedFrom', path);
      return NextResponse.redirect(url);
    }

    // Can't import Prisma in Edge runtime — call internal server endpoint to validate role
    try {
      const origin = req.nextUrl.origin;
      const r = await fetch(`${origin}/api/_internal/getUserRole?userId=${session.user.id}`, {
        method: 'GET',
        headers: { cookie: req.headers.get('cookie') || '' }, // forward cookies
      });
      if (r.status !== 200) {
        const url = req.nextUrl.clone();
        url.pathname = '/dashboard';
        return NextResponse.redirect(url);
      }
      const payload = await r.json();
      const role = payload?.role ?? 'USER';
      if (role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
        const url = req.nextUrl.clone();
        url.pathname = '/dashboard';
        return NextResponse.redirect(url);
      }
    } catch (err) {
      // If internal check fails, redirect to dashboard (safer than allowing)
      const url = req.nextUrl.clone();
      url.pathname = '/dashboard';
      return NextResponse.redirect(url);
    }

    return res;
  }

  // // 3) Protect /api/* — return 401 JSON for any protected API (except public exceptions)
  // if (path.startsWith('/api')) {
  //   if (isPublicApi(path)) {
  //     return res; // allow public webhooks or public APIs
  //   }

  //   if (!session) {
  //     return new NextResponse(
  //       JSON.stringify({ error: 'Unauthorized', code: 'no_session' }),
  //       { status: 401, headers: { 'Content-Type': 'application/json' } }
  //     );
  //   }

  //   // Optional: additional API role checks can be made by calling the internal endpoint
  //   // For performance, keep this minimal — individual APIs may call requireRole() for fine-grained checks.
  //   return res;
  // }

  // default: allow
  return res;
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/api/:path*'],
};
