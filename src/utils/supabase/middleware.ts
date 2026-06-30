import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * updateSession — Middleware helper that refreshes the Supabase auth session
 * and enforces role-based route protection.
 *
 * Called from the root `middleware.ts` on every matching request. It performs
 * two critical duties:
 *  1. Refreshes expired JWT tokens so Server Components receive valid sessions.
 *  2. Enforces access control rules based on authentication state and the
 *     user's `role` column in the `profiles` Postgres table.
 *
 * Route protection rules:
 *  - Unauthenticated users accessing `/dashboard` or `/admin` → redirect to `/login`.
 *  - Authenticated users without the `admin` role accessing `/admin` → redirect to `/dashboard`.
 *  - Authenticated users accessing `/login` → redirect to `/dashboard` (already signed in).
 *
 * @param request - The incoming Next.js middleware request object.
 * @returns A NextResponse — either a redirect or a pass-through with refreshed cookies.
 */
export async function updateSession(request: NextRequest) {
  // Start with a pass-through response that forwards the original request.
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        /**
         * getAll — Reads cookies from the incoming request so the
         * server client can reconstruct the current session.
         * @returns An array of { name, value } cookie objects.
         */
        getAll() {
          return request.cookies.getAll();
        },

        /**
         * setAll — Writes refreshed auth cookies into BOTH the request
         * (so downstream Server Components see updated values) and the
         * response (so the browser receives the new tokens).
         *
         * @param cookiesToSet - Array of cookie descriptors with
         *                       name, value, and serialization options.
         *
         * Important implementation detail:
         *  We must re-create the NextResponse after mutating request
         *  cookies because Next.js reads request cookies at response
         *  creation time. Without this, Server Components would see
         *  stale session data.
         */
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );

          // Re-create the response so it picks up the mutated request cookies.
          supabaseResponse = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // IMPORTANT: Use `getUser()` instead of `getSession()`.
  // `getUser()` contacts the Supabase Auth server to validate and refresh
  // tokens, while `getSession()` only reads from local storage without
  // network validation — making it unsafe for authorization decisions.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // ------------------------------------------------------------------
  // Rule 1: Redirect authenticated users away from the login page.
  // If they already have a valid session, send them to their respective dashboard.
  // ------------------------------------------------------------------
  if (user && pathname.startsWith("/login")) {
    let targetRoute = "/dashboard";
    
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();
        
      if (profile?.role === "admin") {
        targetRoute = "/admin";
      }
    } catch {
      // Ignore errors and default to /dashboard
    }

    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = targetRoute;
    return NextResponse.redirect(redirectUrl);
  }

  // ------------------------------------------------------------------
  // Rule 2: Redirect unauthenticated users trying to access protected
  // routes (/dashboard or /admin) to the login page.
  // ------------------------------------------------------------------
  if (
    !user &&
    (pathname.startsWith("/dashboard") || pathname.startsWith("/admin"))
  ) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  // ------------------------------------------------------------------
  // Rule 3: For /admin paths, verify the user holds the 'admin' role
  // by querying the `profiles` table. Non-admin users are redirected
  // to /dashboard.
  //
  // Database reference: profiles(id [PK], full_name, role ['student','admin'])
  // ------------------------------------------------------------------
  if (user && pathname.startsWith("/admin")) {
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      // If the profile lookup fails or the role is not 'admin',
      // deny access and redirect to the student dashboard.
      if (error || !profile || profile.role !== "admin") {
        const dashboardUrl = request.nextUrl.clone();
        dashboardUrl.pathname = "/dashboard";
        return NextResponse.redirect(dashboardUrl);
      }
    } catch {
      // Network or unexpected error — fail closed by redirecting
      // to the dashboard rather than exposing admin routes.
      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = "/dashboard";
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return supabaseResponse;
}
