import { createClient } from "@/lib/supabase/server";

/**
 * Verifies the current request's session belongs to a logged-in admin.
 * Returns the user id if authorized, or null otherwise.
 */
export async function requireAdmin(): Promise<string | null> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  return adminRow ? user.id : null;
}
