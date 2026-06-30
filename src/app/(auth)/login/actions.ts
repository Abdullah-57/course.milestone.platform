"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

/**
 * AuthFormData — Shape of the form data submitted by the login / signup forms.
 * Used to extract email and password fields from FormData.
 */

/**
 * signIn — Server Action that authenticates a user with email + password.
 *
 * Reads `email` and `password` from the submitted FormData, calls the
 * Supabase Auth `signInWithPassword` method, and redirects to /dashboard
 * on success or /login?error=... on failure.
 *
 * @param formData - The FormData object from the sign-in form submission.
 *                   Expected fields: `email` (string), `password` (string).
 * @returns Never returns — always redirects.
 *
 * Business logic:
 *  - On success, revalidates the layout cache so the session state is
 *    picked up by Server Components immediately.
 *  - On failure, redirects back to /login with an error query parameter
 *    so the Client Component can display a user-friendly error message.
 */
export async function signIn(formData: FormData) {
  const supabase = await createClient();

  const credentials = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  };

  const { data: authData, error } = await supabase.auth.signInWithPassword(credentials);

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  // Fetch the user's role to determine where to route them
  let targetRoute = "/dashboard";
  if (authData.user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .single();

    if (profile?.role === "admin") {
      targetRoute = "/admin";
    }
  }

  revalidatePath("/", "layout");
  redirect(targetRoute);
}

/**
 * signUp — Server Action that registers a new user with email + password.
 *
 * Reads `email`, `password`, and `fullName` from the submitted FormData,
 * calls the Supabase Auth `signUp` method, and redirects accordingly.
 *
 * @param formData - The FormData object from the sign-up form submission.
 *                   Expected fields: `email` (string), `password` (string),
 *                   `fullName` (string).
 * @returns Never returns — always redirects.
 *
 * Business logic:
 *  - Passes `full_name` inside `options.data` so Supabase stores it in
 *    `auth.users.raw_user_meta_data`. A database trigger (or the app's
 *    profile creation flow) should copy this into the `profiles` table.
 *  - On success, the user is immediately authenticated (email confirmation
 *    is disabled) and redirected to /dashboard.
 *  - On failure, redirects back to /login with an error query parameter.
 */
export async function signUp(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const fullName = formData.get("fullName") as string;

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    redirect(`/login?error=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}
