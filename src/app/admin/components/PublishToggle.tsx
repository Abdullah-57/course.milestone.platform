"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toggleCoursePublish } from "../actions";

/**
 * PublishToggleProps — Props for the PublishToggle component.
 * @property courseId    - UUID of the course to toggle.
 * @property isPublished - Current published state from the database.
 */
interface PublishToggleProps {
  courseId: string;
  isPublished: boolean;
}

/**
 * PublishToggle — Client Component that renders an animated toggle switch
 * to flip a course's `is_published` status.
 *
 * @param props - courseId and current isPublished value.
 * @returns A styled toggle switch with optimistic UI and error handling.
 *
 * Business logic:
 *  - Calls the `toggleCoursePublish` Server Action on click.
 *  - Uses optimistic state: immediately flips the visual toggle, then
 *    reverts if the server action returns an error.
 *  - Disables interaction while the action is in flight.
 */
export function PublishToggle({ courseId, isPublished }: PublishToggleProps) {
  const [optimisticState, setOptimisticState] = useState(isPublished);
  const [isPending, setIsPending] = useState(false);

  /**
   * handleToggle — Invokes the Server Action with optimistic state management.
   */
  async function handleToggle() {
    setIsPending(true);
    const previousState = optimisticState;

    // Optimistic update — flip immediately for snappy UX.
    setOptimisticState(!previousState);

    try {
      const result = await toggleCoursePublish(courseId, previousState);

      if (result.error) {
        // Revert on failure.
        setOptimisticState(previousState);
      }
    } catch {
      // Revert on network error.
      setOptimisticState(previousState);
    } finally {
      setIsPending(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 disabled:opacity-60 cursor-pointer"
      style={{
        backgroundColor: optimisticState
          ? "rgb(79 70 229)" /* indigo-600 */
          : "rgb(51 65 85)" /* slate-700 */,
      }}
      aria-label={optimisticState ? "Unpublish course" : "Publish course"}
    >
      {/* Sliding knob */}
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-200 ${
          optimisticState ? "translate-x-6" : "translate-x-1"
        }`}
      />

      {/* Loading indicator */}
      {isPending && (
        <Loader2 className="absolute -right-6 w-4 h-4 text-slate-500 animate-spin" />
      )}
    </button>
  );
}
