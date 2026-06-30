import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

/**
 * proxy — Next.js Proxy entry point for auth session management and
 * role-based route protection.
 *
 * Intercepts every matched request and delegates to `updateSession`,
 * which refreshes the Supabase auth tokens via cookies and enforces
 * access control rules based on the user's role in the `profiles` table.
 *
 * Note: Next.js 16 renamed the `middleware` convention to `proxy` to
 * clarify its role as a request interception layer. The file is now
 * `proxy.ts` and the exported function is `proxy`.
 *
 * @param request - The incoming Next.js request object.
 * @returns A NextResponse — either a redirect or pass-through with refreshed cookies.
 */
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

/**
 * config.matcher — Defines which routes the proxy should run on.
 *
 * Excludes Next.js internals (_next/static, _next/image) and common
 * static asset paths (favicon, SVGs, images) to avoid unnecessary
 * session refresh overhead on non-authenticated resource requests.
 */
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
