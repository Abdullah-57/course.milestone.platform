import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Trophy,
} from "lucide-react";
import type { Course, Milestone, MilestoneProgress } from "@/types/database";
import { MilestoneSequence } from "./components/MilestoneSequence";

/**
 * StudentCourseDashboardProps — Next.js dynamic route params for /dashboard/[courseId].
 */
interface StudentCourseDashboardProps {
  params: Promise<{ courseId: string }>;
}

/**
 * StudentCourseDashboardPage — Server Component for /dashboard/[courseId].
 *
 * Renders the authenticated student's course-specific dashboard. Fetches the
 * course data, all milestones ordered by position, and the current student's
 * milestone_progress entries. Delegates interactive milestone completion to
 * the MilestoneSequence Client Component.
 *
 * @param props - Dynamic route params containing course UUID.
 * @returns The course dashboard with progress overview and milestone sequence.
 *
 * Business logic:
 *  - Requires authentication (redirects to /login if no session).
 *  - Only published courses are accessible.
 *  - Redirects to /dashboard if the course is not found or unpublished.
 *  - Milestones are ordered by `position` ascending for sequential unlocking.
 *  - Progress stats (completed/total, percentage) are calculated server-side.
 *  - The student must be enrolled to see the milestones (enrollment check).
 */
export default async function StudentCourseDashboardPage({
  params,
}: StudentCourseDashboardProps) {
  const { courseId } = await params;
  const supabase = await createClient();

  // ── Auth Guard ──
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // ── 1. Fetch Course (must be published) ──
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .eq("is_published", true)
    .single();

  if (courseError || !course) redirect("/dashboard");
  const typedCourse = course as Course;

  // ── 2. Check Enrollment ──
  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("user_id", user.id)
    .eq("course_id", courseId)
    .single();

  const isEnrolled = !!enrollment;

  // ── 3. Fetch Milestones (ordered by position) ──
  const { data: milestones } = await supabase
    .from("milestones")
    .select("*")
    .eq("course_id", courseId)
    .order("position", { ascending: true });

  const typedMilestones = (milestones as Milestone[]) || [];

  // ── 4. Fetch Student Progress (if enrolled) ──
  let typedProgress: MilestoneProgress[] = [];
  if (isEnrolled && typedMilestones.length > 0) {
    const milestoneIds = typedMilestones.map((m) => m.id);
    const { data: progress } = await supabase
      .from("milestone_progress")
      .select("*")
      .eq("user_id", user.id)
      .in("milestones_id", milestoneIds);

    typedProgress = (progress as MilestoneProgress[]) || [];
  }

  // ── 5. Calculate Progress Stats ──
  const totalMilestones = typedMilestones.length;
  const completedMilestones = typedProgress.filter(
    (p) => p.is_completed
  ).length;
  const progressPercentage =
    totalMilestones > 0
      ? Math.round((completedMilestones / totalMilestones) * 100)
      : 0;
  const isComplete = totalMilestones > 0 && completedMilestones === totalMilestones;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* ── Top Navigation Bar ── */}
      <nav className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>

          {/* Progress Indicator in Nav */}
          {isEnrolled && totalMilestones > 0 && (
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">
                {completedMilestones}/{totalMilestones} completed
              </span>
              <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500"
                  style={{ width: `${progressPercentage}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* ── Course Header ── */}
        <div className="flex flex-col md:flex-row gap-8 items-start mb-10">
          {/* Course Image */}
          {typedCourse.image_url ? (
            <div className="w-full md:w-1/3 shrink-0 rounded-2xl overflow-hidden border border-slate-800">
              <img
                src={typedCourse.image_url}
                alt={typedCourse.title}
                className="w-full h-auto object-cover aspect-video md:aspect-[4/3]"
              />
            </div>
          ) : (
            <div className="w-full md:w-1/3 shrink-0 aspect-video md:aspect-[4/3] rounded-2xl border border-slate-800 bg-gradient-to-br from-indigo-900/50 via-violet-900/30 to-slate-900 flex items-center justify-center">
              <BookOpen className="w-12 h-12 text-indigo-500/40" />
            </div>
          )}

          {/* Course Info + Stats */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight mb-3">
              {typedCourse.title}
            </h1>
            {typedCourse.description && (
              <p className="text-slate-400 text-lg leading-relaxed mb-6">
                {typedCourse.description}
              </p>
            )}

            {/* Progress Stats Grid */}
            {isEnrolled && (
              <div className="grid grid-cols-3 gap-4">
                {/* Completed */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                      Completed
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-slate-100">
                    {completedMilestones}
                    <span className="text-sm font-normal text-slate-500">
                      /{totalMilestones}
                    </span>
                  </p>
                </div>

                {/* Progress */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                      Progress
                    </span>
                  </div>
                  <p className="text-2xl font-bold text-slate-100">
                    {progressPercentage}
                    <span className="text-sm font-normal text-slate-500">
                      %
                    </span>
                  </p>
                </div>

                {/* Status */}
                <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy
                      className={`w-4 h-4 ${isComplete ? "text-amber-400" : "text-slate-500"}`}
                    />
                    <span className="text-xs text-slate-400 font-medium uppercase tracking-wide">
                      Status
                    </span>
                  </div>
                  <p
                    className={`text-sm font-bold ${isComplete ? "text-amber-400" : "text-slate-300"}`}
                  >
                    {isComplete ? "🎉 Complete!" : "In Progress"}
                  </p>
                </div>
              </div>
            )}

            {/* Overall Progress Bar */}
            {isEnrolled && totalMilestones > 0 && (
              <div className="mt-4">
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ease-out ${
                      isComplete
                        ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                        : "bg-gradient-to-r from-indigo-600 to-violet-500"
                    }`}
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Milestone Sequence (Client Component) ── */}
        <MilestoneSequence
          courseId={courseId}
          isEnrolled={isEnrolled}
          milestones={typedMilestones}
          progress={typedProgress}
        />
      </main>
    </div>
  );
}
