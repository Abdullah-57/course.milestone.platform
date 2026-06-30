import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { BookOpen, LogOut } from "lucide-react";
import { signOut } from "./actions";

/**
 * DashboardPage — Server Component that renders the authenticated student dashboard.
 *
 * Fetches the current user session from Supabase and displays a welcome screen.
 * If no authenticated user is found, redirects to /login (defense-in-depth;
 * the proxy layer already guards this route).
 *
 * @returns The dashboard page with user greeting and placeholder content.
 *
 * Business logic:
 *  - Uses `supabase.auth.getUser()` for secure server-side session verification.
 *  - Reads `full_name` from `user_metadata` (set during signup) for the greeting.
 *  - Fetches all published courses to display to the student.
 *  - The sign-out form posts to a Server Action that clears the session.
 */
export default async function DashboardPage() {
  const supabase = await createClient();

  // Verify the session server-side. Redirect if the user somehow bypassed the proxy.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Extract display name from signup metadata, falling back to the email prefix.
  const fullName =
    (user.user_metadata?.full_name as string) ||
    user.email?.split("@")[0] ||
    "Student";

  // Fetch published courses
  const { data: courses, error: coursesError } = await supabase
    .from("courses")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  const publishedCourses = courses || [];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ── Top Navigation Bar ── */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Branding */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30">
              <BookOpen className="w-4.5 h-4.5 text-indigo-400" />
            </div>
            <span className="font-semibold text-lg tracking-tight">
              Course Milestones
            </span>
          </div>

          {/* Sign Out — uses a Server Action instead of a route handler */}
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

      {/* ── Main Content ── */}
      <main className="max-w-6xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">
            Welcome back, {fullName}
          </h1>
          <p className="text-slate-400 text-lg">
            Pick up where you left off or explore new courses below.
          </p>
        </div>

        {/* ── Courses Grid ── */}
        {publishedCourses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publishedCourses.map((course) => (
              <div
                key={course.id}
                className="flex flex-col border border-slate-800 rounded-2xl bg-slate-900/40 overflow-hidden hover:border-slate-700 hover:bg-slate-900/60 transition-all duration-200 group"
              >
                {/* Course Image or Fallback Gradient */}
                {course.image_url ? (
                  <div className="h-40 w-full overflow-hidden">
                    <img
                      src={course.image_url}
                      alt={course.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                ) : (
                  <div className="h-40 w-full bg-gradient-to-br from-indigo-900/50 to-slate-900 flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-indigo-500/40" />
                  </div>
                )}

                {/* Course Info */}
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-slate-100 mb-2">
                    {course.title}
                  </h3>
                  {course.description && (
                    <p className="text-sm text-slate-400 line-clamp-2 mb-4 flex-1">
                      {course.description}
                    </p>
                  )}
                  
                  {/* Action Link */}
                  <a
                    href={`/dashboard/${course.id}`}
                    className="mt-auto block w-full text-center py-2.5 rounded-lg bg-indigo-600/10 text-indigo-400 font-medium hover:bg-indigo-600 hover:text-white transition-colors duration-200"
                  >
                    View Course
                  </a>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="col-span-full flex flex-col items-center justify-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
            <BookOpen className="w-12 h-12 text-slate-700 mb-4" />
            <h2 className="text-lg font-medium text-slate-400 mb-1">
              No courses available
            </h2>
            <p className="text-sm text-slate-500">
              Check back later for new published courses.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
