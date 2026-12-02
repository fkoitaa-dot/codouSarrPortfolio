// eslint-disable-next-line no-restricted-imports -- This client must never reach browser code.
import "server-only";

import { createClient } from "@supabase/supabase-js";

import { getSupabasePublicConfig } from "./config";

export function createSupabaseServiceClient() {
  const { url } = getSupabasePublicConfig();
  const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

  if (!serviceRoleKey) {
    throw new Error("Missing server-only environment variable: SUPABASE_SERVICE_ROLE_KEY.");
  }
  if (serviceRoleKey.startsWith("sb_publishable_")) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY must be a server secret, not a publishable key.");
  }

  return createClient(url, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
