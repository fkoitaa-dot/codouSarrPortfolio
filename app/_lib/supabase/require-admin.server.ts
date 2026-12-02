// eslint-disable-next-line no-restricted-imports -- This helper must remain server-only.
import "server-only";

import { redirect } from "next/navigation";

import { createSupabaseServerClient } from "./server.server";

export async function requireAdmin({ allowCookieWrites = false } = {}) {
  const supabase = await createSupabaseServerClient({ allowCookieWrites });
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    console.error("Unable to verify the Supabase session for an admin page.", authError);
    redirect("/admin/login");
  }

  if (!user) {
    redirect("/admin/login");
  }

  const { data: adminUser, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) {
    console.error("Unable to verify admin membership for an admin page.", adminError);
    redirect("/");
  }

  if (!adminUser) {
    redirect("/");
  }

  return supabase;
}
