import { NextResponse } from "next/server";
import { z } from "zod";

import {
  createLearningResourceFilePath,
  getLearningResourceFileMimeType,
  isLearningResourceFilePath,
  learningResourceFileMimeTypes,
  LEARNING_RESOURCE_BUCKET,
  MAX_LEARNING_RESOURCE_FILE_BYTES,
  sanitizeLearningResourceFileName,
} from "../../../../../_lib/learning-resources";
import { requireAdmin } from "../../../../../_lib/supabase/require-admin.server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

const uploadRequestSchema = z
  .object({
    file_name: z.string().trim().min(1).max(255),
    file_size_bytes: z.number().int().min(1).max(MAX_LEARNING_RESOURCE_FILE_BYTES),
    file_mime_type: z.enum(learningResourceFileMimeTypes),
  })
  .strict();

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Identifiant de ressource invalide." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (error) {
    console.error("Unable to parse a learning resource upload intent.", error);
    return NextResponse.json({ error: "Demande de téléversement invalide." }, { status: 400 });
  }

  const parsed = uploadRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Les informations du fichier sont invalides." },
      { status: 400 },
    );
  }

  const fileName = sanitizeLearningResourceFileName(parsed.data.file_name);
  const mimeType = getLearningResourceFileMimeType(fileName);
  if (fileName.length === 0 || mimeType !== parsed.data.file_mime_type) {
    return NextResponse.json(
      { error: "Le format du fichier ne correspond pas à son nom." },
      { status: 400 },
    );
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const path = createLearningResourceFilePath(id, fileName);
  if (!isLearningResourceFilePath(id, path, mimeType)) {
    return NextResponse.json(
      { error: "Le chemin de fichier généré est invalide." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase.storage
    .from(LEARNING_RESOURCE_BUCKET)
    .createSignedUploadUrl(path, { upsert: false });

  if (error || !data?.token) {
    console.error("Unable to create a signed upload URL for a learning resource.", error);
    return NextResponse.json(
      { error: "L’autorisation temporaire de téléversement n’a pas pu être créée." },
      { status: 503 },
    );
  }

  return NextResponse.json(
    {
      path,
      token: data.token,
      file_name: fileName,
      file_size_bytes: parsed.data.file_size_bytes,
      file_mime_type: mimeType,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
