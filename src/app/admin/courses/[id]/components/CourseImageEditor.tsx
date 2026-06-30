"use client";

import { useState } from "react";
import { updateCourseImage } from "@/app/admin/actions";
import { Loader2, Image as ImageIcon, Check } from "lucide-react";

interface CourseImageEditorProps {
  courseId: string;
  initialImageUrl: string | null;
}

export function CourseImageEditor({ courseId, initialImageUrl }: CourseImageEditorProps) {
  const [imageUrl, setImageUrl] = useState(initialImageUrl || "");
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    setIsPending(true);
    setError(null);
    const result = await updateCourseImage(courseId, imageUrl);
    if (result.error) {
      setError(result.error);
    } else {
      setIsEditing(false);
    }
    setIsPending(false);
  };

  return (
    <div className="mb-8 p-6 border border-slate-800 rounded-xl bg-slate-900/40">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-indigo-400" />
          Course Image
        </h2>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors"
          >
            {imageUrl ? "Change Image" : "Add Image"}
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-400 mb-1">
              Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.png"
              className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all placeholder:text-slate-600"
            />
          </div>
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              Save Image
            </button>
            <button
              onClick={() => {
                setImageUrl(initialImageUrl || "");
                setIsEditing(false);
              }}
              disabled={isPending}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div>
          {imageUrl ? (
            <div className="relative w-full max-w-sm aspect-video rounded-lg overflow-hidden border border-slate-800">
              <img
                src={imageUrl}
                alt="Course cover"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 border border-dashed border-slate-700 rounded-lg bg-slate-950/50">
              <ImageIcon className="w-8 h-8 text-slate-600 mb-2" />
              <p className="text-sm text-slate-500">No image added yet</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
