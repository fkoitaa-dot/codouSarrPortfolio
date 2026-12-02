import { NextResponse } from "next/server";
import { z } from "zod";

import {
  CERTIFICATION_DOCUMENT_BUCKET,
  getCertificationDocumentError,
  getCertificationDocumentMimeType,
  MAX_CERTIFICATION_DOCUMENT_BYTES,
  sanitizeCertificationDocumentFileName,
  certificationDocumentMimeTypes,
  createCertificationDocumentPath,
  isCertificationDocumentPath,
} from "../../../../../_lib/certifications";
import { requireAdmin } from "../../../../../_lib/supabase/require-admin.server";

export const dynamic = "force-dynamic";

type RouteContext = { params: Promise<{ id: string }> };

const uploadRequestSchema = z
  .object({
    file_name: z.string().trim().min(1).max(255),
    file_size_bytes: z.number().int().min(1).max(MAX_CERTIFICATION_DOCUMENT_BYTES),
    file_mime_type: z.enum(certificationDocumentMimeTypes),
  })
  .strict();

export async function POST(request: Request, { params }: RouteContext) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Identifiant de certification invalide." }, { status: 400 });
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (error) {
    console.error("Unable to parse a certification upload intent.", error);
    return NextResponse.json({ error: "Demande de téléversement invalide." }, { status: 400 });
  }

  const parsed = uploadRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Les informations du document sont invalides." },
      { status: 400 },
    );
  }

  const fileName = sanitizeCertificationDocumentFileName(parsed.data.file_name);
  const mimeType = getCertificationDocumentMimeType(fileName);
  const validationError = getCertificationDocumentError({
    name: fileName,
    size: parsed.data.file_size_bytes,
    type: parsed.data.file_mime_type,
  });
  if (fileName.length === 0 || mimeType !== parsed.data.file_mime_type || validationError) {
    return NextResponse.json(
      { error: validationError ?? "Le format du document ne correspond pas à son nom." },
      { status: 400 },
    );
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const path = createCertificationDocumentPath(id, fileName);
  if (!isCertificationDocumentPath(id, path, mimeType)) {
    return NextResponse.json(
      { error: "Le chemin de document généré est invalide." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase.storage
    .from(CERTIFICATION_DOCUMENT_BUCKET)
    .createSignedUploadUrl(path, { upsert: false });

  if (error || !data?.token) {
    console.error("Unable to create a signed certification upload URL.", error);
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
