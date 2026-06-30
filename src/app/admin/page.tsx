import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Eye, BookOpen } from "lucide-react";
import type { Course } from "@/types/database";
import { CreateCourseModal } from "./components/CreateCourseModal";
import { PublishToggle } from "./components/PublishToggle";
import { DeleteCourseButton } from "./components/DeleteCourseButton";

/**
 * AdminPage — Server Component that renders the course management table.
 *
 * Fetches all courses from the `courses` table (ordered newest first)
 * and displays them in a table with publish toggles, view links, and
 * delete buttons. Includes a "Create Course" modal trigger.
 *
 * @returns The admin courses dashboard with a data table or empty state.
 *
 * Business logic:
 *  - Courses are listed regardless of is_published status (admins see all).
 *  - Each row provides quick actions: toggle publish, view detail, delete.
 *  - The CreateCourseModal is a Client Component embedded within this
 *    Server Component page.
 */
export default async function AdminPage() {
  const supabase = await createClient();

  let courses: Course[] = [];
  let fetchError: string | null = null;

  try {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      fetchError = error.message;
    } else {
      courses = (data as Course[]) || [];
    }
  } catch {
    fetchError = "Failed to connect to the database.";
  }

  return (
    <div>
      {/* ── Page Header ── */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-100">
            Course Management
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {courses.length} course{courses.length !== 1 ? "s" : ""} total
          </p>
        </div>
        <CreateCourseModal />
      </div>

      {/* ── Error State ── */}
      {fetchError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-6">
          {fetchError}
        </div>
      )}

      {/* ── Courses Table or Empty State ── */}
      {courses.length > 0 ? (
        <div className="border border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/50">
                <th className="text-left px-6 py-3.5 font-medium text-slate-400">
                  Title
                </th>
                <th className="text-left px-6 py-3.5 font-medium text-slate-400 hidden md:table-cell">
                  Description
                </th>
                <th className="text-center px-6 py-3.5 font-medium text-slate-400">
                  Published
                </th>
                <th className="text-left px-6 py-3.5 font-medium text-slate-400 hidden lg:table-cell">
                  Created
                </th>
                <th className="text-right px-6 py-3.5 font-medium text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr
                  key={course.id}
                  className="border-b border-slate-800/50 last:border-b-0 hover:bg-slate-900/30 transition-colors"
                >
                  {/* Title */}
                  <td className="px-6 py-4 font-medium text-slate-100">
                    {course.title}
                  </td>

                  {/* Description (truncated) */}
                  <td className="px-6 py-4 text-slate-400 max-w-xs truncate hidden md:table-cell">
                    {course.description || "—"}
                  </td>

                  {/* Publish Toggle */}
                  <td className="px-6 py-4 text-center">
                    <div className="flex justify-center">
                      <PublishToggle
                        courseId={course.id}
                        isPublished={course.is_published}
                      />
                    </div>
                  </td>

                  {/* Created Date */}
                  <td className="px-6 py-4 text-slate-500 hidden lg:table-cell">
                    {new Date(course.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/admin/courses/${course.id}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors duration-200"
                        aria-label={`View course: ${course.title}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <DeleteCourseButton
                        courseId={course.id}
                        courseTitle={course.title}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !fetchError && (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
            <BookOpen className="w-12 h-12 text-slate-700 mb-4" />
            <h2 className="text-lg font-medium text-slate-400 mb-1">
              No courses yet
            </h2>
            <p className="text-sm text-slate-500">
              Click &quot;Create Course&quot; to add your first course.
            </p>
          </div>
        )
      )}
    </div>
  );
}
