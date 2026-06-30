"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { enrollInCoursePublic } from "../actions";

/**
 * EnrollButtonProps — Props for the EnrollButton Client Component.
 *
 * @property courseId        - UUID of the course to enroll in.
 * @property isAuthenticated - Whether the current visitor has a valid session.
 */
interface EnrollButtonProps {
  courseId: string;
  isAuthenticated: boolean;
}

/**
 * EnrollButton — Client Component that handles course enrollment from the
 * public marketplace.
 *
 * If the user is not authenticated, clicking the button redirects to /login.
 * If authenticated, it triggers the enrollInCoursePublic Server Action and
 * redirects to the student dashboard view for the course on success.
 *
 * @param props - courseId and authentication state.
 * @returns An interactive enrollment button with loading and error states.
 *
 * Business logic:
 *  - Unauthenticated users are redirected to /login (with return URL intent).
 *  - Authenticated users are enrolled and redirected to /dashboard/{courseId}.
 *  - Errors from the Server Action are displayed inline beneath the button.
 */
export function EnrollButton({ courseId, isAuthenticated }: EnrollButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEnroll() {
    // Redirect unauthenticated users to login first.
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      const result = await enrollInCoursePublic(courseId);

      if (result.error) {
        setError(result.error);
      } else {
        // Enrollment successful — navigate to the student course dashboard.
        router.push(`/dashboard/${courseId}`);
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div>
      <button
        id={`enroll-btn-${courseId}`}
        onClick={handleEnroll}
        disabled={isPending}
        className="w-full py-3 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-500 disabled:opacity-50 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2"
      >
        {isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Enrolling…
          </>
        ) : (
          "Enroll Now"
        )}
      </button>
      {error && (
        <p className="mt-2 text-xs text-red-400 text-center">{error}</p>
      )}
    </div>
  );
}
