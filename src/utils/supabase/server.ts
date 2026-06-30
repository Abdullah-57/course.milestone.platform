import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

/**
 * createClient — Server-side Supabase client factory.
 *
 * Creates and returns a Supabase client configured for use within
 * Next.js Server Components, Server Actions, and Route Handlers.
 *
 * How it works:
 *  - Uses `createServerClient` from @supabase/ssr and wires it into
 *    the Next.js cookie store (`next/headers` → `cookies()`).
 *  - `getAll` reads every Supabase-related cookie so the server can
 *    reconstruct the user session without an extra network round-trip.
 *  - `setAll` writes updated tokens back into the response cookies.
 *    The try/catch silences errors when this function is called from a
 *    read-only Server Component context (cookie writes are only valid
 *    in Server Actions, Route Handlers, and Middleware). The companion
 *    middleware.ts handles session refresh in those read-only cases.
 *
 * @returns A Promise resolving to a typed Supabase client instance
 *          scoped to the current user session.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        /**
         * getAll — Retrieves all cookies from the incoming request.
         * @returns An array of { name, value } cookie objects.
         */
        getAll() {
          return cookieStore.getAll();
        },

        /**
         * setAll — Persists updated auth cookies into the outgoing response.
         *
         * @param cookiesToSet - Array of cookie descriptors containing
         *                       name, value, and serialization options.
         *
         * Business-logic note:
         *  The silent catch is intentional — Server Components cannot
         *  set cookies. The middleware layer handles token refresh for
         *  those contexts, so this failure is safe to swallow.
         */
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component — cookie writes are not
            // supported here. The middleware handles session refresh
            // for these read-only contexts, so this is safe to ignore.
          }
        },
      },
    }
  );
}
