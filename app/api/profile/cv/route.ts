import { NextResponse } from "next/server";

import { isProfileCvPath, PROFILE_FILE_BUCKET } from "../../../_lib/project-media";
import { createSupabaseServiceClient } from "../../../_lib/supabase/service.server";

export const dynamic = "force-dynamic";

async function getPrimaryCvPath(supabase: ReturnType<typeof createSupabaseServiceClient>) {
  const { data: profile, error: profileError } = await supabase
    .from("profile")
    .select("id")
    .eq("is_primary", true)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) return null;

  const { data, error } = await supabase
    .from("profile_private")
    .select("cv_url")
    .eq("profile_id", profile.id)
    .maybeSingle();
  if (error) throw error;
  return data?.cv_url && isProfileCvPath(data.cv_url) ? data.cv_url : null;
}

export async function GET() {
  try {
    const supabase = createSupabaseServiceClient();
    const path = await getPrimaryCvPath(supabase);
    if (!path) return new NextResponse(null, { status: 404 });

    const { data, error } = await supabase.storage
      .from(PROFILE_FILE_BUCKET)
      .createSignedUrl(path, 60);
    if (error || !data?.signedUrl) {
      console.error("Unable to sign the public portfolio CV.", error);
      return new NextResponse(null, { status: 503 });
    }

    const response = NextResponse.redirect(data.signedUrl);
    response.headers.set("Cache-Control", "private, no-store");
    response.headers.set("Referrer-Policy", "no-referrer");
    return response;
  } catch (error) {
    console.error("Unable to load the public portfolio CV.", error);
    return new NextResponse(null, { status: 503 });
  }
}
