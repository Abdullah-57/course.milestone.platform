"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

/**
 * ActionResult — Standardized return type for public enrollment actions.
 */
interface ActionResult {
  error?: string;
  success?: boolean;
}

/**
 * enrollInCoursePublic — Server Action to enroll the current authenticated
 * user in a published course from the public marketplace.
 *
 * @param courseId - UUID of the course to enroll in.
 * @returns ActionResult with error message on failure or success flag.
 *
 * Business logic:
 *  - Requires an authenticated session (returns error if unauthenticated).
 *  - Verifies the course exists and is published before enrolling.
 *  - Inserts into the `enrollments` table (user_id, course_id).
 *  - Handles duplicate enrollment gracefully via Postgres unique constraint.
 *  - Revalidates both /courses and /dashboard paths after enrollment.
 */
export async function enrollInCoursePublic(
  courseId: string
): Promise<ActionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in to enroll." };
  }

  try {
    // Verify the course exists and is published.
    const { data: course, error: courseError } = await supabase
      .from("courses")
      .select("id")
      .eq("id", courseId)
      .eq("is_published", true)
      .single();

    if (courseError || !course) {
      return { error: "This course is not available for enrollment." };
    }

    // Check if already enrolled to provide a friendly message.
    const { data: existingEnrollment } = await supabase
      .from("enrollments")
      .select("id")
      .eq("user_id", user.id)
      .eq("course_id", courseId)
      .single();

    if (existingEnrollment) {
      return { success: true }; // Already enrolled — treat as success.
    }

    // Insert the enrollment record.
    const { error: insertError } = await supabase
      .from("enrollments")
      .insert({
        user_id: user.id,
        course_id: courseId,
      });

    if (insertError) {
      return { error: insertError.message };
    }

    revalidatePath("/courses");
    revalidatePath("/dashboard");
    revalidatePath(`/dashboard/${courseId}`);
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred during enrollment." };
  }
}
