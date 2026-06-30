import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { BookOpen, LayoutDashboard, LogOut, Shield } from "lucide-react";
import { signOut } from "@/app/dashboard/actions";
import Link from "next/link";

/**
 * AdminLayout — Server Component layout for all /admin routes.
 *
 * Renders a top navigation bar with admin branding, navigation links,
 * and a sign-out action. Performs a defense-in-depth authorization check
 * against the `profiles` table (the proxy layer also guards /admin).
 *
 * @param children - The nested admin page content.
 * @returns The admin shell with navigation chrome wrapping page content.
 *
 * Business logic:
 *  - Queries `profiles.role` to confirm the user is an admin.
 *  - Redirects non-admin users to /dashboard even if they bypass the proxy.
 */
export default async function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Defense-in-depth: verify admin role even though proxy already checks.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ── Top Navigation Bar ── */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Branding + Nav Links */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30">
                <Shield className="w-5 h-5 text-indigo-400" />
              </div>
              <span className="font-semibold text-lg tracking-tight">
                Admin Panel
              </span>
            </div>

            <div className="flex items-center gap-1 ml-4">
              <Link
                href="/admin"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors duration-200"
              >
                <LayoutDashboard className="w-4 h-4" />
                Courses
              </Link>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors duration-200"
              >
                <BookOpen className="w-4 h-4" />
                Student View
              </Link>
            </div>
          </div>

          {/* Sign Out */}
          <form action={signOut}>
            <button
              type="submit"
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors duration-200 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </form>
        </div>
      </nav>

      {/* Page Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
