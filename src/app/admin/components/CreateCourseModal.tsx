"use client";

import { useState } from "react";
import { Plus, X, Loader2 } from "lucide-react";
import { createCourse } from "../actions";

/**
 * CreateCourseModal — Client Component that renders a "Create Course" button
 * and an overlay modal with the course creation form.
 *
 * @returns A button that opens a modal with title, description, and image URL fields.
 *
 * Business logic:
 *  - Submits to the `createCourse` Server Action via FormData.
 *  - Shows inline error messages returned by the action.
 *  - Closes the modal and resets the form on success.
 *  - The modal uses a backdrop overlay to prevent interaction with the page behind it.
 */
export function CreateCourseModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * handleSubmit — Submits the form data to the createCourse Server Action.
   * @param formData - Native FormData from the <form> element.
   */
  async function handleSubmit(formData: FormData) {
    setIsPending(true);
    setError(null);

    try {
      const result = await createCourse(formData);

      if (result.error) {
        setError(result.error);
        setIsPending(false);
        return;
      }

      // Success — close modal and reset state.
      setIsOpen(false);
      setIsPending(false);
    } catch {
      setError("A network error occurred. Please try again.");
      setIsPending(false);
    }
  }

  return (
    <>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setError(null);
        }}
        className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors duration-200 cursor-pointer"
      >
        <Plus className="w-4 h-4" />
        Create Course
      </button>

      {/* Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !isPending && setIsOpen(false)}
          />

          {/* Modal Card */}
          <div className="relative z-10 w-full max-w-lg mx-4 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl shadow-black/50">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
              <h2 className="text-lg font-semibold text-slate-100">
                Create New Course
              </h2>
              <button
                type="button"
                onClick={() => !isPending && setIsOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form action={handleSubmit} className="p-6 space-y-4">
              {/* Error Banner */}
              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                  {error}
                </div>
              )}

              {/* Title Field */}
              <div>
                <label
                  htmlFor="create-course-title"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Title <span className="text-red-400">*</span>
                </label>
                <input
                  id="create-course-title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g. Introduction to Web Development"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                />
              </div>

              {/* Description Field */}
              <div>
                <label
                  htmlFor="create-course-desc"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Description
                </label>
                <textarea
                  id="create-course-desc"
                  name="description"
                  rows={3}
                  placeholder="A brief overview of the course content..."
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm resize-none"
                />
              </div>

              {/* Image URL Field */}
              <div>
                <label
                  htmlFor="create-course-img"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Image URL
                </label>
                <input
                  id="create-course-img"
                  name="imageUrl"
                  type="url"
                  placeholder="https://example.com/course-banner.jpg"
                  className="w-full px-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                />
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isPending}
                  className="px-4 py-2.5 rounded-lg text-sm text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors duration-200 cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors duration-200 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Creating…
                    </>
                  ) : (
                    "Create Course"
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
