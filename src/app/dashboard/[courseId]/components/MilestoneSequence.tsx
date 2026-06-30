"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  CheckCircle2,
  Lock,
  PlayCircle,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Milestone, MilestoneProgress } from "@/types/database";
import {
  enrollInCourseDashboard,
  toggleMilestoneCompletion,
} from "@/app/dashboard/[courseId]/actions";

/**
 * MilestoneSequenceProps — Data passed from the Server Component.
 *
 * @property courseId   - UUID of the current course.
 * @property isEnrolled - Whether the student is enrolled in this course.
 * @property milestones - All milestones for the course, ordered by `position` ASC.
 * @property progress   - The current student's milestone_progress entries.
 */
interface MilestoneSequenceProps {
  courseId: string;
  isEnrolled: boolean;
  milestones: Milestone[];
  progress: MilestoneProgress[];
}

/**
 * MilestoneSequence — Client Component that renders the interactive milestone
 * timeline for the student course dashboard.
 *
 * @param props - courseId, enrollment status, milestones, and progress data.
 * @returns The enrollment CTA (if not enrolled) or the full milestone timeline.
 *
 * Business logic — Sequential Unlocking Rule:
 *  A milestone is unlocked ONLY if:
 *    1. It is the first milestone (position === 1), OR
 *    2. The milestone with the immediately preceding position (position - 1)
 *       has a matching entry in `milestone_progress` where `is_completed = true`.
 *
 *  Locked milestones are rendered with muted grey opacity and a Lock icon.
 *  All click actions are blocked on locked milestones.
 *  A "Mark as Complete" button is shown only for the currently active unlocked milestone.
 */
export function MilestoneSequence({
  courseId,
  isEnrolled,
  milestones,
  progress,
}: MilestoneSequenceProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  /**
   * isMilestoneComplete — Checks if a specific milestone has been completed
   * by the current student.
   *
   * @param milestoneId - UUID of the milestone to check.
   * @returns true if a matching progress entry exists with is_completed = true.
   */
  const isMilestoneComplete = (milestoneId: string): boolean => {
    return progress.some(
      (p) => p.milestones_id === milestoneId && p.is_completed
    );
  };

  /**
   * isMilestoneUnlocked — Determines if a milestone should be accessible
   * based on the sequential position-based unlock rule.
   *
   * @param milestone - The milestone to check.
   * @returns true if the milestone is the first (position=1) or if the
   *          immediately preceding milestone (position-1) is completed.
   *
   * Rule: unlocked if position === 1, OR the milestone whose position
   * equals (this.position - 1) has is_completed = true in progress.
   */
  const isMilestoneUnlocked = (milestone: Milestone): boolean => {
    // First milestone is always unlocked for enrolled students.
    if (milestone.position === 1) return true;

    // Find the milestone with the immediately preceding position.
    const previousMilestone = milestones.find(
      (m) => m.position === milestone.position - 1
    );

    // If no preceding milestone exists (e.g., gaps in positions), unlock.
    if (!previousMilestone) return true;

    // Unlocked only if the preceding milestone is completed.
    return isMilestoneComplete(previousMilestone.id);
  };

  /**
   * handleEnroll — Enrolls the student in the course via Server Action.
   * Refreshes the page on success to show the milestone sequence.
   */
  async function handleEnroll() {
    setIsPending(true);
    setError(null);
    try {
      const result = await enrollInCourseDashboard(courseId);
      if (result.error) {
        setError(result.error);
      } else {
        router.refresh();
      }
    } catch {
      setError("Failed to enroll. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  /**
   * handleMarkComplete — Marks the currently active milestone as complete
   * via Server Action. Only callable on unlocked, incomplete milestones.
   *
   * @param milestoneId - UUID of the milestone to mark complete.
   */
  async function handleMarkComplete(milestoneId: string) {
    setIsPending(true);
    setError(null);
    try {
      const result = await toggleMilestoneCompletion(
        courseId,
        milestoneId,
        true
      );
      if (result.error) {
        setError(result.error);
      }
    } catch {
      setError("Failed to update progress.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="mt-2">
      {/* ── Error Banner ── */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
          {error}
        </div>
      )}

      {/* ── Not Enrolled State ── */}
      {!isEnrolled ? (
        <div className="flex flex-col items-center justify-center py-20 border border-slate-800 rounded-2xl bg-slate-900/40">
          <div className="w-16 h-16 rounded-2xl bg-indigo-600/15 border border-indigo-500/25 flex items-center justify-center mb-5">
            <PlayCircle className="w-8 h-8 text-indigo-400" />
          </div>
          <h2 className="text-xl font-bold text-slate-100 mb-2">
            Ready to start learning?
          </h2>
          <p className="text-slate-400 mb-8 text-center max-w-md leading-relaxed">
            Enroll in this course to track your progress and unlock milestones
            one by one.
          </p>
          <button
            id="enroll-course-btn"
            onClick={handleEnroll}
            disabled={isPending}
            className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-medium transition-all duration-200 cursor-pointer shadow-lg shadow-indigo-600/20"
          >
            {isPending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Enrolling…
              </>
            ) : (
              "Enroll Now"
            )}
          </button>
        </div>
      ) : (
        /* ── Enrolled State: Milestone Timeline ── */
        <div>
          <div className="flex items-center gap-3 mb-6">
            <h2 className="text-xl font-bold text-slate-100">
              Course Milestones
            </h2>
            <span className="text-sm text-slate-500">
              ({milestones.length} total)
            </span>
          </div>

          {milestones.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-slate-800 rounded-2xl bg-slate-900/20">
              <p className="text-slate-500 italic">
                No milestones have been added to this course yet.
              </p>
            </div>
          ) : (
            /*
             * ── Timeline Layout ──
             * Uses a two-column CSS Grid approach:
             *   Column 1 (w-[46px]): Node boxes + connector lines
             *   Column 2 (flex-1):   Milestone cards
             *
             * Each milestone occupies TWO rows in the grid:
             *   Row A: The node box + card (aligned via items-start)
             *   Row B: A connector line segment (only between milestones)
             *
             * The connector is a normal-flow element in Column 1, so it
             * can NEVER overlap with the node boxes above or below it.
             */
            <div className="flex flex-col">
              {milestones.map((ms, index) => {
                const isComplete = isMilestoneComplete(ms.id);
                const isUnlocked = isMilestoneUnlocked(ms);
                const isExpanded = expandedId === ms.id;
                const hasContent = !!ms.content_markdown;
                const isLast = index === milestones.length - 1;

                return (
                  <div key={ms.id} id={`milestone-${ms.id}`}>
                    {/* ── Milestone Row ── */}
                    <div
                      className={`flex items-stretch transition-all duration-300 ${!isUnlocked ? "opacity-40 grayscale" : ""
                        }`}
                    >
                      {/* Left Column: Timeline Node + Connector Line */}
                      <div className="flex flex-col items-center mr-4 w-[46px]">
                        {/* ── Timeline Node ──
                         * 46×46px box showing position number, check, or lock. */}
                        <div
                          className={`shrink-0 w-[46px] h-[46px] flex items-center justify-center border-2 rounded-xl transition-all duration-300 ${isComplete
                            ? "bg-emerald-500/15 border-emerald-500/40"
                            : isUnlocked
                              ? "bg-indigo-600/15 border-indigo-500/40"
                              : "bg-slate-900 border-slate-700"
                            }`}
                        >
                          <span
                            className={
                              isComplete
                                ? "text-emerald-400"
                                : isUnlocked
                                  ? "text-indigo-400"
                                  : "text-slate-500"
                            }
                          >
                            {isComplete ? (
                              <CheckCircle2 className="w-5 h-5" />
                            ) : isUnlocked ? (
                              <span className="text-sm font-bold">
                                {ms.position}
                              </span>
                            ) : (
                              <Lock className="w-4 h-4" />
                            )}
                          </span>
                        </div>

                        {/* ── Connector Line ──
                         * This line uses `grow` to stretch the remaining height
                         * of the flex container (which matches the card's height plus its bottom padding).
                         */}
                        {!isLast && (
                          <div
                            className={`w-[2px] grow transition-colors duration-300 ${isComplete
                              ? "bg-emerald-500/50"
                              : isUnlocked
                                ? "bg-indigo-500/30"
                                : "bg-slate-700/30"
                              }`}
                          />
                        )}
                      </div>

                      {/* ── Milestone Card ──
                       * The pb-6 wrapper adds spacing below the card, acting as
                       * the gap to the next milestone row. */}
                      <div className="flex-1 pb-6">
                        <div
                          className={`p-6 border rounded-2xl transition-all duration-300 ${isComplete
                            ? "border-emerald-500/20 bg-emerald-500/5"
                            : isUnlocked
                              ? "border-slate-700 bg-slate-900/60 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/5"
                              : "border-slate-800 bg-slate-900/20 pointer-events-none select-none"
                            }`}
                        >
                          <div className="flex items-start justify-between gap-4">
                            {/* Milestone Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h3
                                  className={`text-lg font-bold truncate ${isUnlocked
                                    ? "text-slate-100"
                                    : "text-slate-500"
                                    }`}
                                >
                                  {ms.title}
                                </h3>
                                {isComplete && (
                                  <span className="shrink-0 px-2 py-0.5 text-xs font-medium rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                    Done
                                  </span>
                                )}
                              </div>
                              {ms.description && (
                                <p
                                  className={`text-sm leading-relaxed ${isUnlocked
                                    ? "text-slate-400"
                                    : "text-slate-600"
                                    }`}
                                >
                                  {ms.description}
                                </p>
                              )}

                              {/* Expand/Collapse Content Toggle — only for unlocked */}
                              {isUnlocked && hasContent && (
                                <button
                                  onClick={() =>
                                    setExpandedId(isExpanded ? null : ms.id)
                                  }
                                  className="mt-3 flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors cursor-pointer"
                                >
                                  {isExpanded ? (
                                    <>
                                      <ChevronUp className="w-3.5 h-3.5" />
                                      Hide Content
                                    </>
                                  ) : (
                                    <>
                                      <ChevronDown className="w-3.5 h-3.5" />
                                      View Content
                                    </>
                                  )}
                                </button>
                              )}
                            </div>

                            {/* ── Action Button Area ── */}
                            <div className="shrink-0">
                              {!isUnlocked ? (
                                <div className="flex items-center gap-1.5 text-slate-500 px-3 py-2 rounded-lg bg-slate-800/50 text-xs font-medium border border-slate-700/50 cursor-not-allowed">
                                  <Lock className="w-3.5 h-3.5" />
                                  Locked
                                </div>
                              ) : isComplete ? (
                                <div className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                                  <CheckCircle2 className="w-4 h-4" />
                                  Completed
                                </div>
                              ) : (
                                <button
                                  id={`mark-complete-${ms.id}`}
                                  onClick={() => handleMarkComplete(ms.id)}
                                  disabled={isPending}
                                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-500 shadow-md shadow-indigo-600/20 transition-all duration-200 cursor-pointer disabled:opacity-50"
                                >
                                  {isPending ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                  ) : (
                                    <CheckCircle2 className="w-4 h-4" />
                                  )}
                                  Mark as Complete
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Expanded Content Markdown */}
                          {isUnlocked && isExpanded && ms.content_markdown && (
                            <div className="mt-5 p-5 rounded-xl bg-slate-950/60 border border-slate-800 prose prose-invert prose-slate prose-sm max-w-none">
                              <ReactMarkdown>
                                {ms.content_markdown}
                              </ReactMarkdown>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
