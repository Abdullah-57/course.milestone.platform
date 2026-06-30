"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/utils/supabase/server";

/**
 * ActionResult — Standardized return type for all admin Server Actions.
 * Contains either an error message or a success flag.
 */
interface ActionResult {
  error?: string;
  success?: boolean;
}

/**
 * createCourse — Server Action that inserts a new course record.
 *
 * Reads title, description, and imageUrl from the submitted FormData.
 * New courses default to unpublished (is_published = false).
 *
 * @param formData - FormData with fields: title (string, required),
 *                   description (string), imageUrl (string, optional).
 * @returns ActionResult with error message on failure or success flag.
 *
 * Business logic:
 *  - Title is required and trimmed.
 *  - Courses start unpublished so admins must explicitly publish them.
 *  - Revalidates /admin to refresh the course list after insertion.
 */
export async function createCourse(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const imageUrl = formData.get("imageUrl") as string;

  if (!title?.trim()) {
    return { error: "Course title is required." };
  }

  try {
    const { error } = await supabase.from("courses").insert({
      title: title.trim(),
      description: description?.trim() || "",
      image_url: imageUrl?.trim() || null,
      is_published: false,
    });

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while creating the course." };
  }
}

/**
 * toggleCoursePublish — Server Action that flips a course's published state.
 *
 * @param courseId      - UUID of the course to toggle.
 * @param currentStatus - The current is_published boolean (will be inverted).
 * @returns ActionResult with error message on failure or success flag.
 *
 * Business logic:
 *  - Students can only see courses where is_published = true.
 *  - Un-publishing hides the course but does not remove existing enrollments.
 */
export async function toggleCoursePublish(
  courseId: string,
  currentStatus: boolean
): Promise<ActionResult> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("courses")
      .update({ is_published: !currentStatus })
      .eq("id", courseId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while updating the course." };
  }
}

/**
 * deleteCourse — Server Action that permanently removes a course.
 *
 * @param courseId - UUID of the course to delete.
 * @returns ActionResult with error message on failure or success flag.
 *
 * Business logic:
 *  - Destructive action — the UI must confirm before calling.
 *  - Cascading FK constraints should also remove associated milestones.
 */
export async function deleteCourse(courseId: string): Promise<ActionResult> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("courses")
      .delete()
      .eq("id", courseId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/admin");
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while deleting the course." };
  }
}

/**
 * updateCourseImage — Server Action that updates the image URL for an existing course.
 *
 * @param courseId - UUID of the course to update.
 * @param imageUrl - The new image URL string.
 * @returns ActionResult with error message on failure or success flag.
 */
export async function updateCourseImage(
  courseId: string,
  imageUrl: string
): Promise<ActionResult> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("courses")
      .update({ image_url: imageUrl?.trim() || null })
      .eq("id", courseId);

    if (error) {
      return { error: error.message };
    }

    revalidatePath("/admin");
    revalidatePath(`/admin/courses/${courseId}`);
    return { success: true };
  } catch {
    return { error: "An unexpected error occurred while updating the course image." };
  }
}

