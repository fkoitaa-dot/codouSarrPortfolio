import { z } from "zod";

export const CERTIFICATION_DOCUMENT_BUCKET = "coco-certification-documents";
export const MAX_CERTIFICATION_DOCUMENT_BYTES = 10 * 1024 * 1024;

export const certificationDocumentMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

const mimeTypeByExtension: Record<string, (typeof certificationDocumentMimeTypes)[number]> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const documentSignatures: Record<
  (typeof certificationDocumentMimeTypes)[number],
  (bytes: Uint8Array) => boolean
> = {
  "application/pdf": (bytes) =>
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d,
  "image/jpeg": (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  "image/png": (bytes) =>
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a,
  "image/webp": (bytes) =>
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50,
};

function getFileExtension(fileName: string) {
  return fileName.split(".").at(-1)?.toLowerCase() ?? "";
}

export function sanitizeCertificationDocumentFileName(fileName: string) {
  return Array.from(fileName.replace(/[\\/]/g, "_"))
    .filter((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      return codePoint >= 0x20 && codePoint !== 0x7f;
    })
    .join("")
    .trim()
    .slice(0, 255);
}

export function getCertificationDocumentMimeType(fileName: string) {
  return mimeTypeByExtension[getFileExtension(fileName)] ?? null;
}

export function getCertificationDocumentError(
  file: Pick<File, "name" | "size" | "type"> & { signatureBytes?: Uint8Array },
) {
  if (file.size <= 0) return "Ce fichier est vide.";
  if (file.size > MAX_CERTIFICATION_DOCUMENT_BYTES) {
    return "Le document dépasse la limite de 10 Mo.";
  }

  const expectedMimeType = getCertificationDocumentMimeType(file.name);
  if (!expectedMimeType) {
    return "Format non accepté. Choisissez un PDF, JPEG, PNG ou WEBP.";
  }
  if (file.type && file.type !== expectedMimeType) {
    return "Le format du document ne correspond pas à son extension.";
  }
  if (file.signatureBytes && !documentSignatures[expectedMimeType](file.signatureBytes)) {
    return "Le contenu réel du document ne correspond pas au format annoncé.";
  }

  return null;
}

export function createCertificationDocumentPath(certificationId: string, fileName: string) {
  const mimeType = getCertificationDocumentMimeType(fileName);
  if (!mimeType) throw new Error("Format de document non pris en charge.");

  const extension = getFileExtension(fileName);
  return `certifications/${certificationId}/${crypto.randomUUID()}.${extension}`;
}

export function isCertificationDocumentPath(
  certificationId: string,
  path: string,
  mimeType: string,
) {
  if (!z.string().uuid().safeParse(certificationId).success) return false;
  if (!certificationDocumentMimeTypes.some((allowedType) => allowedType === mimeType)) return false;
  if (getCertificationDocumentMimeType(path) !== mimeType) return false;

  const escapedId = certificationId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(
    `^certifications/${escapedId}/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\.(pdf|jpg|jpeg|png|webp)$`,
    "i",
  ).test(path);
}
