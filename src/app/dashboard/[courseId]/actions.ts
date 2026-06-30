"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

/**
 * ActionResult — Standardized return type for student dashboard actions.
 */
interface ActionResult {
  error?: string;
  success?: boolean;
}

/**
 * enrollInCourseDashboard — Server Action to enroll the current student
 * in a course from the student dashboard view.
 *
 * @param courseId - UUID of the course to enroll in.
 * @returns ActionResult with error message on failure or success flag.
 *
 * Business logic:
 *  - Requires authentication.
 *  - Inserts into the `enrollments` table (user_id, course_id).
 *  - Handles duplicate enrollment via Postgres unique constraint.
 *  - Revalidates the dashboard course page to refresh enrollment state.
 */
export async function enrollInCourseDashboard(
  courseId: string
): Promise<ActionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in to enroll." };
  }

  try {
    const { error } = await supabase.from("enrollments").insert({
      user_id: user.id,
      course_id: courseId,
    });

    if (error) {
      // Postgres unique constraint means already enrolled.
      if (error.code === "23505") {
        return { success: true };
      }
      return { error: error.message };
    }

    revalidatePath(`/dashboard/${courseId}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred during enrollment." };
  }
}

/**
 * toggleMilestoneCompletion — Server Action to toggle a milestone's
 * completion state for the current student.
 *
 * @param courseId    - UUID of the course (for path revalidation).
 * @param milestoneId - UUID of the milestone to toggle.
 * @param isCompleted - The new desired completion state (true/false).
 * @returns ActionResult with error message on failure or success flag.
 *
 * Business logic:
 *  - Upserts a record in `milestone_progress` for this user + milestone.
 *  - If `isCompleted` is true, sets `completed_at` to the current timestamp.
 *  - If `isCompleted` is false, clears `completed_at` to null.
 *  - Does NOT enforce sequential unlock at the action level (the UI handles
 *    visibility; the server trusts that only unlocked milestones are toggled).
 *  - Revalidates the dashboard course page to reflect updated progress.
 */
export async function toggleMilestoneCompletion(
  courseId: string,
  milestoneId: string,
  isCompleted: boolean
): Promise<ActionResult> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be logged in." };
  }

  try {
    // Check if a progress record already exists for this user + milestone.
    const { data: existingProgress } = await supabase
      .from("milestone_progress")
      .select("id")
      .eq("user_id", user.id)
      .eq("milestones_id", milestoneId)
      .single();

    if (existingProgress) {
      // Update the existing progress record.
      const { error } = await supabase
        .from("milestone_progress")
        .update({
          is_completed: isCompleted,
          completed_at: isCompleted ? new Date().toISOString() : null,
        })
        .eq("id", existingProgress.id);

      if (error) return { error: error.message };
    } else {
      // Insert a new progress record.
      const { error } = await supabase.from("milestone_progress").insert({
        user_id: user.id,
        milestones_id: milestoneId,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date().toISOString() : null,
      });

      if (error) return { error: error.message };
    }

    revalidatePath(`/dashboard/${courseId}`);
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred updating progress." };
  }
}
