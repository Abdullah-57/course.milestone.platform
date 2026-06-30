"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

/**
 * MilestoneActionResult — Standardized return type for milestone Server Actions.
 */
interface MilestoneActionResult {
  error?: string;
  success?: boolean;
}

/**
 * createMilestone — Server Action that adds a new milestone to a course.
 *
 * @param formData - FormData with fields: courseId (string), title (string),
 *                   description (string), position (integer string),
 *                   contentMarkdown (string).
 * @returns MilestoneActionResult with error or success.
 *
 * Business logic:
 *  - The `position` integer determines the unlock order within the course.
 *    Students must complete milestones in ascending position order.
 *  - Title and position are required.
 *  - Revalidates the course detail page after insertion.
 */
export async function createMilestone(
  formData: FormData
): Promise<MilestoneActionResult> {
  const supabase = await createClient();

  const courseId = formData.get("courseId") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const position = parseInt(formData.get("position") as string, 10);
  const contentMarkdown = formData.get("contentMarkdown") as string;

  if (!title?.trim()) {
    return { error: "Milestone title is required." };
  }

  if (isNaN(position) || position < 1) {
    return { error: "Position must be a positive integer (1 or higher)." };
  }

  try {
    const { error } = await supabase.from("milestones").insert({
      course_id: courseId,
      title: title.trim(),
      description: description?.trim() || "",
      position,
      content_markdown: contentMarkdown?.trim() || "",
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath(`/admin/courses/${courseId}`);
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while creating the milestone." };
  }
}

/**
 * updateMilestone — Server Action that edits an existing milestone.
 *
 * @param formData - FormData with fields: milestoneId (string), courseId (string),
 *                   title (string), description (string), position (integer string),
 *                   contentMarkdown (string).
 * @returns MilestoneActionResult with error or success.
 *
 * Business logic:
 *  - Changing the `position` re-orders the milestone within the course sequence.
 *  - Revalidates the course detail page to reflect updates.
 */
export async function updateMilestone(
  formData: FormData
): Promise<MilestoneActionResult> {
  const supabase = await createClient();

  const milestoneId = formData.get("milestoneId") as string;
  const courseId = formData.get("courseId") as string;
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const position = parseInt(formData.get("position") as string, 10);
  const contentMarkdown = formData.get("contentMarkdown") as string;

  if (!title?.trim()) {
    return { error: "Milestone title is required." };
  }

  if (isNaN(position) || position < 1) {
    return { error: "Position must be a positive integer (1 or higher)." };
  }

  try {
    const { error } = await supabase
      .from("milestones")
      .update({
        title: title.trim(),
        description: description?.trim() || "",
        position,
        content_markdown: contentMarkdown?.trim() || "",
      })
      .eq("id", milestoneId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath(`/admin/courses/${courseId}`);
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while updating the milestone." };
  }
}

/**
 * deleteMilestone — Server Action that removes a milestone from a course.
 *
 * @param milestoneId - UUID of the milestone to delete.
 * @param courseId    - UUID of the parent course (for path revalidation).
 * @returns MilestoneActionResult with error or success.
 *
 * Business logic:
 *  - Destructive action — the UI should confirm before calling.
 *  - Deleting a milestone may affect students who were mid-sequence;
 *    the remaining milestones keep their positions unchanged.
 */
export async function deleteMilestone(
  milestoneId: string,
  courseId: string
): Promise<MilestoneActionResult> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("milestones")
      .delete()
      .eq("id", milestoneId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath(`/admin/courses/${courseId}`);
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while deleting the milestone." };
  }
}
