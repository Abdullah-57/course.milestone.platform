import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import {
  BookOpen,
  GraduationCap,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import type { Course } from "@/types/database";
import { EnrollButton } from "./components/EnrollButton";

/**
 * CoursesMarketplacePage — Public Server Component at /courses.
 *
 * Fetches all courses where `is_published = true` from the `courses` table
 * and renders them in an accessible, visually rich card grid. Each card
 * displays the course title, description, image (or gradient fallback), and
 * an "Enroll" button that triggers a Server Action.
 *
 * @returns The public course marketplace page with SEO-optimized metadata.
 *
 * Business logic:
 *  - Only published courses are shown (filtered server-side via Supabase).
 *  - Enrollment requires authentication — the EnrollButton Client Component
 *    handles the redirect-to-login flow for unauthenticated users.
 *  - Courses are ordered by `created_at` descending (newest first).
 */
export const metadata = {
  title: "Course Marketplace | Milestone Platform",
  description:
    "Browse and enroll in expertly designed milestone-based courses. Track your progress and unlock sequential learning milestones.",
};

export default async function CoursesMarketplacePage() {
  const supabase = await createClient();

  let courses: Course[] = [];
  let fetchError: string | null = null;

  // Check if the current visitor is authenticated (for enrollment state).
  const {
    data: { user },
  } = await supabase.auth.getUser();

  try {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .eq("is_published", true)
      .order("created_at", { ascending: false });

    if (error) {
      fetchError = error.message;
    } else {
      courses = (data as Course[]) || [];
    }
  } catch {
    fetchError = "Failed to load courses. Please try again later.";
  }

  // Fetch the user's existing enrollments to show "Enrolled" badges.
  let enrolledCourseIds: Set<string> = new Set();
  if (user) {
    try {
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select("course_id")
        .eq("user_id", user.id);

      if (enrollments) {
        enrolledCourseIds = new Set(enrollments.map((e) => e.course_id));
      }
    } catch {
      // Silently ignore — enrollment status is non-critical for page render.
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ── Navigation Bar ── */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
          >
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-indigo-600/20 border border-indigo-500/30">
              <GraduationCap className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="font-semibold text-lg tracking-tight">
              Milestone Platform
            </span>
          </Link>

          <div className="flex items-center gap-3">
            {user ? (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors duration-200"
              >
                Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <Link
                href="/login"
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors duration-200"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="relative overflow-hidden">
        {/* Background glow effect */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px]" />
        </div>

        <div className="max-w-6xl mx-auto px-6 pt-20 pb-16 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-medium mb-6">
            <Sparkles className="w-4 h-4" />
            Milestone-Based Learning
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 bg-gradient-to-b from-white to-slate-400 bg-clip-text text-transparent">
            Explore Our Courses
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Each course is built around sequential milestones. Complete them one
            by one to master the material at your own pace.
          </p>
        </div>
      </section>

      {/* ── Main Content ── */}
      <main className="max-w-6xl mx-auto px-6 pb-20">
        {/* Error State */}
        {fetchError && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-8">
            {fetchError}
          </div>
        )}

        {/* Courses Grid */}
        {courses.length > 0 ? (
          <>
            <div className="flex items-center justify-between mb-8">
              <p className="text-slate-400 text-sm">
                {courses.length} course{courses.length !== 1 ? "s" : ""}{" "}
                available
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {courses.map((course) => {
                const isEnrolled = enrolledCourseIds.has(course.id);

                return (
                  <div
                    key={course.id}
                    id={`course-card-${course.id}`}
                    className="group relative flex flex-col border border-slate-800 rounded-2xl bg-slate-900/40 overflow-hidden hover:border-indigo-500/40 hover:bg-slate-900/60 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5"
                  >
                    {/* Course Image or Fallback Gradient */}
                    {course.image_url ? (
                      <div className="h-48 w-full overflow-hidden">
                        <img
                          src={course.image_url}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                      </div>
                    ) : (
                      <div className="h-48 w-full bg-gradient-to-br from-indigo-900/50 via-violet-900/30 to-slate-900 flex items-center justify-center relative">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(99,102,241,0.15),transparent_70%)]" />
                        <BookOpen className="w-12 h-12 text-indigo-500/40 group-hover:text-indigo-400/60 transition-colors duration-300" />
                      </div>
                    )}

                    {/* Enrolled Badge */}
                    {isEnrolled && (
                      <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium backdrop-blur-sm">
                        Enrolled
                      </div>
                    )}

                    {/* Course Info */}
                    <div className="p-6 flex flex-col flex-1">
                      <h3 className="text-lg font-bold text-slate-100 mb-2 group-hover:text-white transition-colors">
                        {course.title}
                      </h3>
                      {course.description && (
                        <p className="text-sm text-slate-400 line-clamp-3 mb-5 flex-1 leading-relaxed">
                          {course.description}
                        </p>
                      )}

                      {/* Action Area */}
                      <div className="mt-auto">
                        {isEnrolled ? (
                          <Link
                            href={`/dashboard/${course.id}`}
                            className="block w-full text-center py-3 rounded-xl bg-emerald-500/10 text-emerald-400 font-medium hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 transition-all duration-200"
                          >
                            Continue Learning →
                          </Link>
                        ) : (
                          <EnrollButton
                            courseId={course.id}
                            isAuthenticated={!!user}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          !fetchError && (
            <div className="flex flex-col items-center justify-center py-24 border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
              <div className="w-16 h-16 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-5">
                <BookOpen className="w-8 h-8 text-slate-600" />
              </div>
              <h2 className="text-lg font-semibold text-slate-400 mb-2">
                No courses available yet
              </h2>
              <p className="text-sm text-slate-500 max-w-md text-center">
                Our course catalog is being prepared. Check back soon for new
                milestone-based learning experiences.
              </p>
            </div>
          )
        )}
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-6 flex items-center justify-between text-sm text-slate-500">
          <span>© 2026 Milestone Platform</span>
          <span>Built with Next.js & Supabase</span>
        </div>
      </footer>
    </div>
  );
}
