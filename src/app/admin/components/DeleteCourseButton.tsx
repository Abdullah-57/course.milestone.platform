"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { deleteCourse } from "../actions";

/**
 * DeleteCourseButtonProps — Props for the DeleteCourseButton component.
 * @property courseId    - UUID of the course to delete.
 * @property courseTitle - Title shown in the confirmation prompt.
 */
interface DeleteCourseButtonProps {
  courseId: string;
  courseTitle: string;
}

/**
 * DeleteCourseButton — Client Component that renders a delete icon button
 * with a browser confirmation dialog before executing the deletion.
 *
 * @param props - courseId and courseTitle for deletion and confirmation.
 * @returns A styled delete button with confirm-before-delete behavior.
 *
 * Business logic:
 *  - Uses `window.confirm()` to prevent accidental deletions.
 *  - Calls the `deleteCourse` Server Action after confirmation.
 *  - Shows a spinner while the action is in flight.
 */
export function DeleteCourseButton({
  courseId,
  courseTitle,
}: DeleteCourseButtonProps) {
  const [isPending, setIsPending] = useState(false);

  /**
   * handleDelete — Confirms with the user, then calls the Server Action.
   */
  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${courseTitle}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setIsPending(true);
    try {
      await deleteCourse(courseId);
    } catch {
      // The page will revalidate regardless; errors are handled server-side.
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors duration-200 disabled:opacity-50 cursor-pointer"
      aria-label={`Delete course: ${courseTitle}`}
    >
      {isPending ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <Trash2 className="w-4 h-4" />
      )}
    </button>
  );
}
