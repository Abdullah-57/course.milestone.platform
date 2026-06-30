import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { Course, Milestone } from "@/types/database";
import { MilestoneManager } from "./components/MilestoneManager";
import { CourseImageEditor } from "./components/CourseImageEditor";

interface CourseDetailPageProps {
  params: Promise<{ id: string }>;
}

/**
 * CourseDetailPage — Server Component for /admin/courses/[id].
 * Fetches course + milestones, delegates interactive CRUD to MilestoneManager.
 *
 * @param props - Dynamic route params containing course UUID.
 * @returns Course header with milestone management below.
 */
export default async function CourseDetailPage({ params }: CourseDetailPageProps) {
  const { id: courseId } = await params;
  const supabase = await createClient();

  const { data: course, error: courseError } = await supabase
    .from("courses").select("*").eq("id", courseId).single();

  if (courseError || !course) redirect("/admin");

  const typedCourse = course as Course;

  const { data: milestones, error: milestonesError } = await supabase
    .from("milestones").select("*").eq("course_id", courseId)
    .order("position", { ascending: true });

  return (
    <div>
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-slate-100 transition-colors mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Courses
      </Link>

      <div className="mb-8 p-6 border border-slate-800 rounded-xl bg-slate-900/40">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-100">{typedCourse.title}</h1>
            {typedCourse.description && <p className="text-slate-400 mt-2 max-w-2xl">{typedCourse.description}</p>}
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${typedCourse.is_published ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" : "bg-slate-800 text-slate-400 border border-slate-700"}`}>
            {typedCourse.is_published ? "Published" : "Draft"}
          </span>
        </div>
      </div>

      <CourseImageEditor courseId={courseId} initialImageUrl={typedCourse.image_url} />

      {milestonesError && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-6">
          Failed to load milestones: {milestonesError.message}
        </div>
      )}

      <MilestoneManager courseId={courseId} milestones={(milestones as Milestone[]) || []} />
    </div>
  );
}
