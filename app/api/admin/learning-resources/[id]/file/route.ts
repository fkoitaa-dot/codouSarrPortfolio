import { NextResponse } from "next/server";
import { z } from "zod";

import {
  getLearningResourceFileMimeType,
  isLearningResourceFilePath,
  LEARNING_RESOURCE_BUCKET,
  sanitizeLearningResourceFileName,
} from "../../../../../_lib/learning-resources";
import { requireAdmin } from "../../../../../_lib/supabase/require-admin.server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

function invalidResourceId(id: string) {
  return !z.string().uuid().safeParse(id).success;
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (invalidResourceId(id)) {
    return NextResponse.json({ error: "Ressource introuvable." }, { status: 404 });
  }

  const supabase = await requireAdmin();
  const { data: resource, error: resourceError } = await supabase
    .from("personal_learning_resources")
    .select("resource_type, file_path, file_name, file_mime_type")
    .eq("id", id)
    .maybeSingle();

  if (resourceError) {
    console.error("Unable to read a learning resource before download.", resourceError);
    return NextResponse.json(
      { error: "Téléchargement temporairement indisponible." },
      { status: 503 },
    );
  }
  if (
    !resource ||
    resource.resource_type !== "file" ||
    !resource.file_path ||
    !resource.file_name ||
    !resource.file_mime_type ||
    sanitizeLearningResourceFileName(resource.file_name) !== resource.file_name ||
    getLearningResourceFileMimeType(resource.file_name) !== resource.file_mime_type ||
    !isLearningResourceFilePath(id, resource.file_path, resource.file_mime_type)
  ) {
    return NextResponse.json({ error: "Fichier introuvable." }, { status: 404 });
  }

  const { data: signedFile, error: signingError } = await supabase.storage
    .from(LEARNING_RESOURCE_BUCKET)
    .createSignedUrl(resource.file_path, 60, { download: resource.file_name });
  if (signingError || !signedFile?.signedUrl) {
    console.error("Unable to sign a private learning resource download.", signingError);
    return NextResponse.json(
      { error: "Le téléchargement temporaire du fichier privé n’a pas pu être créé." },
      { status: 503 },
    );
  }

  const response = NextResponse.redirect(signedFile.signedUrl, 307);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export async function DELETE(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (invalidResourceId(id)) {
    return NextResponse.json({ error: "Identifiant de ressource invalide." }, { status: 400 });
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (error) {
    console.error("Unable to parse a learning resource cleanup request.", error);
    return NextResponse.json({ error: "Demande de nettoyage invalide." }, { status: 400 });
  }

  const parsedBody = z.object({ path: z.string() }).safeParse(rawBody);
  if (!parsedBody.success) {
    return NextResponse.json({ error: "Chemin de fichier invalide." }, { status: 400 });
  }
  const path = parsedBody.data.path;
  const mimeType = getLearningResourceFileMimeType(path);
  if (!mimeType || !isLearningResourceFilePath(id, path, mimeType)) {
    return NextResponse.json({ error: "Chemin de fichier invalide." }, { status: 400 });
  }

  const { data: references, error: referenceError } = await supabase
    .from("personal_learning_resources")
    .select("id")
    .eq("file_path", path)
    .limit(1);
  if (referenceError) {
    console.error("Unable to check a file before upload cleanup.", referenceError);
    return NextResponse.json({ error: "Le fichier n’a pas pu être vérifié." }, { status: 503 });
  }
  if (references && references.length > 0) {
    return NextResponse.json({ error: "Ce fichier est encore utilisé." }, { status: 409 });
  }

  const { error: removeError } = await supabase.storage
    .from(LEARNING_RESOURCE_BUCKET)
    .remove([path]);
  if (removeError) {
    console.error("Unable to remove an unreferenced upload.", removeError);
    return NextResponse.json(
      { error: "Le fichier temporaire n’a pas pu être retiré." },
      { status: 503 },
    );
  }

  return NextResponse.json({ message: "Fichier temporaire retiré." });
}
