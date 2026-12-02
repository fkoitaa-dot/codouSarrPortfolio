import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

import {
  isProjectImageReferenced,
  isProjectImagePath,
  LEGACY_PROJECT_IMAGE_BUCKET,
  PROJECT_IMAGE_BUCKET,
} from "../../../_lib/project-media";
import { getSupabasePublicConfig } from "../../../_lib/supabase/config";
import { createSupabaseServiceClient } from "../../../_lib/supabase/service.server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };
const imageContentTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function createPublicSupabaseClient() {
  const { url, publishableKey } = getSupabasePublicConfig();
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function GET(request: Request, { params }: RouteContext) {
  const { path } = await params;
  const requestedPath = path.join("/");
  const searchParams = new URL(request.url).searchParams;
  const projectSlug = searchParams.get("project");
  const source = searchParams.get("source");
  if (
    !isProjectImagePath(requestedPath) ||
    !projectSlug ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectSlug) ||
    (source !== null && source !== "legacy")
  ) {
    return new NextResponse(null, { status: 404 });
  }

  const supabase =
    source === "legacy" ? createPublicSupabaseClient() : createSupabaseServiceClient();
  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("cover_image, gallery, source_details")
    .eq("slug", projectSlug)
    .eq("published", true)
    .maybeSingle();

  if (projectError) {
    console.error("Unable to verify project publication before serving an image.", projectError);
    return new NextResponse(null, { status: 503 });
  }
  const imageSource = source === "legacy" ? "legacy" : "private";
  if (!project || !isProjectImageReferenced(project, requestedPath, imageSource)) {
    return new NextResponse(null, { status: 404 });
  }

  const imageBucket = source === "legacy" ? LEGACY_PROJECT_IMAGE_BUCKET : PROJECT_IMAGE_BUCKET;
  let imageData: ArrayBuffer | null = null;
  let imageError: unknown = null;
  if (source === "legacy") {
    const publicUrl = supabase.storage.from(imageBucket).getPublicUrl(requestedPath).data.publicUrl;
    const imageResponse = await fetch(publicUrl, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (imageResponse.ok) {
      imageData = await imageResponse.arrayBuffer();
    } else {
      imageError = new Error(`Supabase Storage returned HTTP ${imageResponse.status}.`);
    }
  } else {
    const result = await supabase.storage.from(imageBucket).download(requestedPath);
    imageData = result.data ? await result.data.arrayBuffer() : null;
    imageError = result.error;
  }
  if (imageError || !imageData) {
    console.error("Unable to load a published project image.", imageError);
    return new NextResponse(null, { status: 503 });
  }

  const extension = requestedPath.split(".").at(-1)?.toLowerCase() ?? "";
  const response = new NextResponse(imageData, {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": imageContentTypes[extension] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    },
  });
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
