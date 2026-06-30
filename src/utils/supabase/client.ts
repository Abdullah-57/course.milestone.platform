import { createBrowserClient } from "@supabase/ssr";

/**
 * createClient — Browser-side Supabase client factory.
 *
 * Creates and returns a Supabase client configured for use within
 * React Client Components (marked with 'use client').
 *
 * How it works:
 *  - Uses `createBrowserClient` from @supabase/ssr which automatically
 *    reads and writes auth tokens to/from browser cookies, keeping the
 *    session in sync with the server-side client.
 *  - Reads the project URL and publishable (anon) key from public
 *    environment variables exposed to the browser bundle.
 *
 * @returns A typed Supabase client instance scoped to the current user session.
 */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
