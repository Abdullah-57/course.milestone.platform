"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

/**
 * signOut — Server Action that terminates the current user session.
 *
 * Calls `supabase.auth.signOut()` to invalidate the session on the
 * Supabase Auth server and clear the auth cookies. Then revalidates
 * the layout cache and redirects the user to the login page.
 *
 * @returns Never returns — always redirects to /login.
 *
 * Business logic:
 *  - Must be invoked via a <form action={signOut}> from a Server or
 *    Client Component. This follows the architectural rule of using
 *    Server Actions for all state modifications.
 *  - Errors during sign-out are silently ignored — the redirect to
 *    /login still occurs so the user ends up in a clean state.
 */
export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}
