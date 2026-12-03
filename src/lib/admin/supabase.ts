import { createBrowserClient } from "@supabase/ssr";

type AdminSupabaseClient = ReturnType<typeof createBrowserClient>;

export type AdminIdentity = {
  id: string;
  email: string | null;
};

export type AdminAccess =
  | { status: "signed-out" }
  | { status: "not-admin" }
  | { status: "authorized"; user: AdminIdentity };

let browserClient: AdminSupabaseClient | null = null;

export function getAdminSupabaseClient() {
  if (typeof window === "undefined") {
    throw new Error("The administrator Supabase client is only available in the browser.");
  }

  if (browserClient) return browserClient;

  const url = import.meta.env["NEXT_PUBLIC_SUPABASE_URL"];
  const publishableKey = import.meta.env["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"];

  if (!url || !publishableKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for the Vite application.",
    );
  }
  if (!publishableKey.startsWith("sb_publishable_")) {
    throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY must be a Supabase publishable key.");
  }

  browserClient = createBrowserClient(url, publishableKey);
  return browserClient;
}

export async function getAdminAccess(): Promise<AdminAccess> {
  const supabase = getAdminSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    console.error("Unable to verify the Supabase session for the Vite admin area.", authError);
    throw new Error("La session administrateur n’a pas pu être vérifiée.");
  }
  if (!user) return { status: "signed-out" };

  const { data: membership, error: membershipError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError) {
    console.error("Unable to verify admin membership for the Vite admin area.", membershipError);
    throw new Error("Les droits administrateur n’ont pas pu être vérifiés.");
  }
  if (!membership) return { status: "not-admin" };

  return {
    status: "authorized",
    user: { id: user.id, email: user.email ?? null },
  };
}
