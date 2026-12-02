"use client";

import {
  CERTIFICATION_DOCUMENT_BUCKET,
  getCertificationDocumentError,
  getCertificationDocumentMimeType,
} from "../../_lib/certifications";
import { uploadWithSignedUrl } from "../../_lib/supabase/signed-upload.client";
import { z } from "zod";

const signedUploadResponseSchema = z.object({
  path: z.string(),
  token: z.string().min(1),
  file_name: z.string(),
  file_size_bytes: z.number().int(),
  file_mime_type: z.string(),
});

export async function uploadCertificationDocument(
  file: File,
  certificationId: string,
  onProgress: (percentage: number) => void,
  onPathCreated: (path: string) => void,
) {
  const fileError = getCertificationDocumentError(file);
  if (fileError) throw new Error(fileError);

  const mimeType = getCertificationDocumentMimeType(file.name);
  if (!mimeType) throw new Error("Format de document non pris en charge.");

  const response = await fetch(`/api/admin/certifications/${certificationId}/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      file_name: file.name,
      file_size_bytes: file.size,
      file_mime_type: mimeType,
    }),
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const errorMessage =
      typeof payload === "object" &&
      payload !== null &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : "L’autorisation temporaire de téléversement n’a pas pu être créée.";
    throw new Error(errorMessage);
  }

  const upload = signedUploadResponseSchema.safeParse(payload);
  if (!upload.success || upload.data.file_mime_type !== mimeType) {
    throw new Error("Supabase a renvoyé une réponse de téléversement invalide.");
  }

  onPathCreated(upload.data.path);
  await uploadWithSignedUrl({
    bucket: CERTIFICATION_DOCUMENT_BUCKET,
    path: upload.data.path,
    token: upload.data.token,
    file,
    contentType: mimeType,
    onProgress,
  });

  return {
    path: upload.data.path,
    fileName: upload.data.file_name,
    fileSizeBytes: upload.data.file_size_bytes,
    mimeType: upload.data.file_mime_type,
  };
}
