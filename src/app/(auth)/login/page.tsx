"use client";

import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { signIn, signUp } from "./actions";
import { BookOpen, Mail, Lock, User, Loader2 } from "lucide-react";

/**
 * ActiveTab — Union type for the two form modes.
 * Controls which form (sign-in or sign-up) is currently visible.
 */
type ActiveTab = "signin" | "signup";

/**
 * LoginPage — Client Component that renders the Sign In / Sign Up forms.
 *
 * Displays a tabbed card interface allowing users to toggle between
 * signing into an existing account and creating a new one. Both forms
 * submit to Next.js Server Actions (`signIn` / `signUp`).
 *
 * @returns The login/signup card UI with error/success feedback banners.
 *
 * Business logic:
 *  - Reads `?error=` and `?success=` query parameters to display feedback
 *    banners returned by the Server Actions after redirects.
 *  - Uses a pending state to disable the submit button and show a spinner
 *    while the Server Action is in flight.
 *  - Sign-up collects an additional "Full Name" field that is stored in
 *    the user's Supabase `raw_user_meta_data` and subsequently synced
 *    to the `profiles.full_name` column.
 */
function LoginForm() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("signin");
  const [isPending, setIsPending] = useState(false);
  const searchParams = useSearchParams();

  // Read feedback messages set by Server Action redirects.
  const errorMessage = searchParams.get("error");
  const successMessage = searchParams.get("success");

  /**
   * handleSubmit — Wraps the Server Action call with a loading state.
   *
   * @param formData - The native FormData from the <form> element.
   * @param action   - The Server Action function to invoke (signIn or signUp).
   *
   * Sets `isPending` to true before calling the action. Because the
   * Server Action always redirects, `isPending` is only reset to false
   * if an unexpected error is caught (e.g., network failure before redirect).
   */
  async function handleSubmit(
    formData: FormData,
    action: (formData: FormData) => Promise<void>
  ) {
    setIsPending(true);
    try {
      await action(formData);
    } catch {
      // Server Actions redirect on both success and failure, so this
      // catch only fires on unexpected network-level errors.
      setIsPending(false);
    }
  }

  return (
    <div className="w-full">
      {/* ── Branding Header ── */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 mb-4">
          <BookOpen className="w-7 h-7 text-indigo-400" />
        </div>
        <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
          Course Milestones
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Unlock your learning journey, one milestone at a time.
        </p>
      </div>

      {/* ── Card Container ── */}
      <div className="bg-slate-900/70 backdrop-blur-xl border border-slate-800 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden">
        {/* ── Tab Switcher ── */}
        <div className="flex border-b border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab("signin")}
            className={`flex-1 py-3.5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
              activeTab === "signin"
                ? "text-indigo-400 border-b-2 border-indigo-500 bg-slate-800/30"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("signup")}
            className={`flex-1 py-3.5 text-sm font-medium transition-colors duration-200 cursor-pointer ${
              activeTab === "signup"
                ? "text-indigo-400 border-b-2 border-indigo-500 bg-slate-800/30"
                : "text-slate-400 hover:text-slate-300"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* ── Form Body ── */}
        <div className="p-6">
          {/* Feedback Banners */}
          {errorMessage && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="mb-4 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
              {successMessage}
            </div>
          )}

          {/* ── Sign In Form ── */}
          {activeTab === "signin" && (
            <form
              action={(formData) => handleSubmit(formData, signIn)}
              className="space-y-4"
            >
              {/* Email Field */}
              <div>
                <label
                  htmlFor="signin-email"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="signin-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="signin-password"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="signin-password"
                    name="password"
                    type="password"
                    required
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Signing in…
                  </>
                ) : (
                  "Sign In"
                )}
              </button>
            </form>
          )}

          {/* ── Sign Up Form ── */}
          {activeTab === "signup" && (
            <form
              action={(formData) => handleSubmit(formData, signUp)}
              className="space-y-4"
            >
              {/* Full Name Field */}
              <div>
                <label
                  htmlFor="signup-fullname"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="signup-fullname"
                    name="fullName"
                    type="text"
                    required
                    placeholder="Jane Doe"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="signup-password"
                  className="block text-sm font-medium text-slate-300 mb-1.5"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    id="signup-password"
                    name="password"
                    type="password"
                    required
                    minLength={6}
                    placeholder="Min. 6 characters"
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-slate-800/60 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all duration-200 text-sm"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isPending}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium text-sm transition-colors duration-200 flex items-center justify-center gap-2 cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Creating account…
                  </>
                ) : (
                  "Create Account"
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      {/* ── Footer Note ── */}
      <p className="text-center text-xs text-slate-500 mt-6">
        By continuing, you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center p-12"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>}>
      <LoginForm />
    </Suspense>
  );
}
