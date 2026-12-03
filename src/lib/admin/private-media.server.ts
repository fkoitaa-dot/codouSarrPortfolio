import { createClient } from "@supabase/supabase-js";

import type { PrivateMediaRequest } from "./private-media";

function getServerEnvironment(name: string) {
  const value = typeof process === "undefined" ? undefined : process.env[name];
  if (!value) throw new Error(`Missing server environment variable: ${name}.`);
  return value;
}

export async function createPrivateAdminMediaUrlOnServer(
  request: PrivateMediaRequest,
): Promise<string> {
  const url = getServerEnvironment("NEXT_PUBLIC_SUPABASE_URL");
  const publishableKey = getServerEnvironment("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  const serviceRoleKey = getServerEnvironment("SUPABASE_SERVICE_ROLE_KEY");

  if (!publishableKey.startsWith("sb_publishable_")) {
    throw new Error("The Supabase publishable key is invalid.");
  }
  if (serviceRoleKey.startsWith("sb_publishable_")) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY must be a server secret.");
  }

  const userClient = createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: { headers: { Authorization: `Bearer ${request.accessToken}` } },
  });
  const {
    data: { user },
    error: authError,
  } = await userClient.auth.getUser(request.accessToken);

  if (authError || !user) {
    console.error("Unable to authenticate a private media URL request.", authError);
    throw new Error("La session administrateur n’est pas valide.");
  }

  const { data: membership, error: membershipError } = await userClient
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (membershipError || !membership) {
    console.error("Unable to authorize a private media URL request.", membershipError);
    throw new Error("Les droits administrateur sont nécessaires pour ce fichier.");
  }

  const serviceClient = createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data, error } = await serviceClient.storage
    .from(request.bucket)
    .createSignedUrl(request.path, 60);

  if (error || !data?.signedUrl) {
    console.error("Unable to create a short-lived private media URL.", error);
    throw new Error("Le lien privé du fichier n’a pas pu être généré.");
  }

  return data.signedUrl;
}
