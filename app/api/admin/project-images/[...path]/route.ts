import { NextResponse } from "next/server";

import {
  isProjectImagePath,
  isProjectImageReferenced,
  LEGACY_PROJECT_IMAGE_BUCKET,
  PROJECT_IMAGE_BUCKET,
} from "../../../../_lib/project-media";
import { requireAdmin } from "../../../../_lib/supabase/require-admin.server";
import { createSupabaseServiceClient } from "../../../../_lib/supabase/service.server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ path: string[] }> };
const imageContentTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(request: Request, { params }: RouteContext) {
  const { path } = await params;
  const requestedPath = path.join("/");
  const source = new URL(request.url).searchParams.get("source");
  if (!isProjectImagePath(requestedPath) || (source !== null && source !== "legacy")) {
    return new NextResponse(null, { status: 404 });
  }

  await requireAdmin();
  const supabase = createSupabaseServiceClient();
  if (source === "legacy") {
    const { data: projects, error: projectError } = await supabase
      .from("projects")
      .select("cover_image, gallery, source_details");

    if (projectError) {
      console.error("Unable to verify legacy project image ownership.", projectError);
      return new NextResponse(null, { status: 503 });
    }
    if (!projects?.some((project) => isProjectImageReferenced(project, requestedPath, "legacy"))) {
      return new NextResponse(null, { status: 404 });
    }
  }

  const { data, error } = await supabase.storage
    .from(source === "legacy" ? LEGACY_PROJECT_IMAGE_BUCKET : PROJECT_IMAGE_BUCKET)
    .download(requestedPath);

  if (error || !data) {
    console.error("Unable to load an admin project image preview.", error);
    return new NextResponse(null, { status: 503 });
  }

  const extension = requestedPath.split(".").at(-1)?.toLowerCase() ?? "";
  const response = new NextResponse(await data.arrayBuffer(), {
    headers: {
      "Cache-Control": "private, no-store",
      "Content-Type": imageContentTypes[extension] ?? "application/octet-stream",
      "X-Content-Type-Options": "nosniff",
    },
  });
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
