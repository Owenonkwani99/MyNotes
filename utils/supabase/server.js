

import { createServerClient } from '@supabase/ssr';


const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const createClient = (cookieStore) => {
  // Lazy access to next/headers to avoid importing it at module load time.
  // This lets this module be safely imported in contexts that don't support
  // `next/headers` at top-level (for example during build or in client code
  // that only accidentally imports this file).
  const getCookieStore = () => {
    if (cookieStore) return cookieStore;
    try {
      const { cookies } = require('next/headers');
      const cookieApi = cookies();
      return {
        get(name) { return cookieApi.get(name)?.value; },
        set(name, value, options) { cookieApi.set(name, value, options); },
        remove(name, options) { cookieApi.delete(name, options); }
      };
    } catch (err) {
      return {
        get: () => undefined,
        set: () => {},
        remove: () => {}
      };
    }
  };

  const cs = getCookieStore();

  return createServerClient(
    supabaseUrl,
    supabaseKey,
    {
      cookies: cs
    }
  );
};
