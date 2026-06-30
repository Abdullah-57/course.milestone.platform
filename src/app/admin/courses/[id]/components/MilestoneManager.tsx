"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2, X, Loader2, GripVertical } from "lucide-react";
import type { Milestone } from "@/types/database";
import { createMilestone, updateMilestone, deleteMilestone } from "../actions";

/**
 * MilestoneManagerProps — Props for the MilestoneManager component.
 * @property courseId   - UUID of the parent course.
 * @property milestones - Array of milestones fetched server-side, ordered by position.
 */
interface MilestoneManagerProps {
  courseId: string;
  milestones: Milestone[];
}

/**
 * MilestoneManager — Client Component that handles all milestone CRUD.
 *
 * Renders an ordered list of milestones with edit/delete actions, plus
 * a collapsible form for creating new milestones. Editing is done inline
 * by swapping a milestone row into a pre-filled form.
 *
 * @param props - courseId and milestones array from the server.
 * @returns The milestone list with create/edit/delete UI.
 *
 * Business logic:
 *  - Milestones are displayed in `position` order (ascending).
 *  - The `position` field is an explicit integer input so admins
 *    control the exact unlock sequence for students.
 *  - Only one form (create or edit) is shown at a time.
 */
export function MilestoneManager({ courseId, milestones }: MilestoneManagerProps) {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * handleCreate — Submits the create milestone form.
   * @param formData - FormData with title, description, position, contentMarkdown.
   */
  async function handleCreate(formData: FormData) {
    setIsPending(true);
    setError(null);
    try {
      const result = await createMilestone(formData);
      if (result.error) { setError(result.error); }
      else { setShowCreateForm(false); }
    } catch { setError("Network error. Please try again."); }
    finally { setIsPending(false); }
  }

  /**
   * handleUpdate — Submits the edit milestone form.
   * @param formData - FormData with milestoneId, courseId, title, description, position, contentMarkdown.
   */
  async function handleUpdate(formData: FormData) {
    setIsPending(true);
    setError(null);
    try {
      const result = await updateMilestone(formData);
      if (result.error) { setError(result.error); }
      else { setEditingId(null); }
    } catch { setError("Network error. Please try again."); }
    finally { setIsPending(false); }
  }

  /**
   * handleDelete — Confirms and deletes a milestone.
   * @param milestoneId - UUID of the milestone to delete.
   * @param title       - Title shown in the confirmation prompt.
   */
  async function handleDelete(milestoneId: string, title: string) {
    if (!window.confirm(`Delete milestone "${title}"? This cannot be undone.`)) return;
    setIsPending(true);
    try { await deleteMilestone(milestoneId, courseId); }
    catch { setError("Failed to delete milestone."); }
    finally { setIsPending(false); }
  }

  return (
    <div>
      {/* ── Section Header ── */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-slate-100">
          Milestones ({milestones.length})
        </h2>
        {!showCreateForm && !editingId && (
          <button
            type="button"
            onClick={() => { setShowCreateForm(true); setError(null); }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Milestone
          </button>
        )}
      </div>

      {/* ── Error Banner ── */}
      {error && (
        <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm mb-4">
          {error}
        </div>
      )}

      {/* ── Create Form ── */}
      {showCreateForm && (
        <div className="mb-6 p-5 border border-indigo-500/30 rounded-xl bg-slate-900/60">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider">New Milestone</h3>
            <button type="button" onClick={() => { setShowCreateForm(false); setError(null); }} className="p-1 rounded text-slate-400 hover:text-slate-100 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <form action={handleCreate} className="space-y-4">
            <input type="hidden" name="courseId" value={courseId} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="new-title" className="block text-sm font-medium text-slate-300 mb-1">Title *</label>
                <input id="new-title" name="title" required className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              </div>
              <div>
                <label htmlFor="new-position" className="block text-sm font-medium text-slate-300 mb-1">Position *</label>
                <input id="new-position" name="position" type="number" min={1} required defaultValue={milestones.length + 1} className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
              </div>
            </div>
            <div>
              <label htmlFor="new-desc" className="block text-sm font-medium text-slate-300 mb-1">Description</label>
              <textarea id="new-desc" name="description" rows={2} className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
            <div>
              <label htmlFor="new-content" className="block text-sm font-medium text-slate-300 mb-1">Markdown Content</label>
              <textarea id="new-content" name="contentMarkdown" rows={5} placeholder="# Lesson content in Markdown..." className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowCreateForm(false)} disabled={isPending} className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 cursor-pointer disabled:opacity-50">Cancel</button>
              <button type="submit" disabled={isPending} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium disabled:opacity-50 cursor-pointer">
                {isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : "Save Milestone"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ── Milestone List ── */}
      {milestones.length > 0 ? (
        <div className="space-y-3">
          {milestones.map((ms) =>
            editingId === ms.id ? (
              /* ── Inline Edit Form ── */
              <div key={ms.id} className="p-5 border border-indigo-500/30 rounded-xl bg-slate-900/60">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider">Editing Milestone</h3>
                  <button type="button" onClick={() => { setEditingId(null); setError(null); }} className="p-1 rounded text-slate-400 hover:text-slate-100 cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form action={handleUpdate} className="space-y-4">
                  <input type="hidden" name="milestoneId" value={ms.id} />
                  <input type="hidden" name="courseId" value={courseId} />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor={`edit-title-${ms.id}`} className="block text-sm font-medium text-slate-300 mb-1">Title *</label>
                      <input id={`edit-title-${ms.id}`} name="title" required defaultValue={ms.title} className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    </div>
                    <div>
                      <label htmlFor={`edit-pos-${ms.id}`} className="block text-sm font-medium text-slate-300 mb-1">Position *</label>
                      <input id={`edit-pos-${ms.id}`} name="position" type="number" min={1} required defaultValue={ms.position} className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor={`edit-desc-${ms.id}`} className="block text-sm font-medium text-slate-300 mb-1">Description</label>
                    <textarea id={`edit-desc-${ms.id}`} name="description" rows={2} defaultValue={ms.description} className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                  </div>
                  <div>
                    <label htmlFor={`edit-md-${ms.id}`} className="block text-sm font-medium text-slate-300 mb-1">Markdown Content</label>
                    <textarea id={`edit-md-${ms.id}`} name="contentMarkdown" rows={5} defaultValue={ms.content_markdown} className="w-full px-3 py-2 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-indigo-500/50" />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button type="button" onClick={() => setEditingId(null)} disabled={isPending} className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:bg-slate-800 cursor-pointer disabled:opacity-50">Cancel</button>
                    <button type="submit" disabled={isPending} className="flex items-center gap-2 px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium disabled:opacity-50 cursor-pointer">
                      {isPending ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating…</> : "Update Milestone"}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* ── Milestone Row ── */
              <div key={ms.id} className="flex items-center gap-4 p-4 border border-slate-800 rounded-xl bg-slate-900/30 hover:bg-slate-900/50 transition-colors group">
                <GripVertical className="w-4 h-4 text-slate-700 shrink-0" />
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-indigo-600/15 border border-indigo-500/25 text-indigo-400 text-sm font-bold shrink-0">
                  {ms.position}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-100 truncate">{ms.title}</p>
                  {ms.description && <p className="text-sm text-slate-400 truncate mt-0.5">{ms.description}</p>}
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button type="button" onClick={() => { setEditingId(ms.id); setShowCreateForm(false); setError(null); }} className="p-2 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-colors cursor-pointer">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button type="button" onClick={() => handleDelete(ms.id, ms.title)} disabled={isPending} className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer disabled:opacity-50">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      ) : (
        !showCreateForm && (
          <div className="flex flex-col items-center justify-center py-16 border border-dashed border-slate-800 rounded-2xl bg-slate-900/30">
            <GripVertical className="w-10 h-10 text-slate-700 mb-3" />
            <p className="text-slate-400 font-medium">No milestones yet</p>
            <p className="text-sm text-slate-500 mt-1">Add the first milestone to build your course sequence.</p>
          </div>
        )
      )}
    </div>
  );
}
