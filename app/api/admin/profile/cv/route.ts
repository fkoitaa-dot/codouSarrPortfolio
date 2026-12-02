import { NextResponse } from "next/server";

import { isProfileCvPath, PROFILE_FILE_BUCKET } from "../../../../_lib/project-media";
import { requireAdmin } from "../../../../_lib/supabase/require-admin.server";
import { createSupabaseServiceClient } from "../../../../_lib/supabase/service.server";

export const dynamic = "force-dynamic";

export async function GET() {
  await requireAdmin();
  const supabase = createSupabaseServiceClient();
  const { data: profile, error: profileError } = await supabase
    .from("profile")
    .select("id")
    .eq("is_primary", true)
    .maybeSingle();
  if (profileError) {
    console.error("Unable to load the admin CV profile.", profileError);
    return new NextResponse(null, { status: 503 });
  }
  if (!profile) return new NextResponse(null, { status: 404 });

  const { data: privateProfile, error } = await supabase
    .from("profile_private")
    .select("cv_url")
    .eq("profile_id", profile.id)
    .maybeSingle();
  if (error) {
    console.error("Unable to load the admin CV reference.", error);
    return new NextResponse(null, { status: 503 });
  }
  const path = privateProfile?.cv_url;
  if (!path || !isProfileCvPath(path)) return new NextResponse(null, { status: 404 });

  const { data, error: signingError } = await supabase.storage
    .from(PROFILE_FILE_BUCKET)
    .createSignedUrl(path, 60);
  if (signingError || !data?.signedUrl) {
    console.error("Unable to sign the admin CV.", signingError);
    return new NextResponse(null, { status: 503 });
  }

  const response = NextResponse.redirect(data.signedUrl);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
