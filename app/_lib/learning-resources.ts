import { z } from "zod";

export const LEARNING_RESOURCE_BUCKET = "coco-learning-resources";
export const MAX_LEARNING_RESOURCE_FILE_BYTES = 10 * 1024 * 1024;
export const learningResourceFileMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
] as const;

export const learningResourceTypes = [
  "file",
  "youtube",
  "article",
  "tutorial",
  "training_platform",
  "website",
  "other",
] as const;

export type LearningResourceType = (typeof learningResourceTypes)[number];
export type LearningResourceFileMimeType = (typeof learningResourceFileMimeTypes)[number];

export type LearningResourceRecord = {
  id: string;
  title: string;
  description: string | null;
  resource_type: LearningResourceType;
  external_url: string | null;
  module_name: string | null;
  topic: string | null;
  skill: string | null;
  added_on: string;
  personal_notes: string | null;
  file_path: string | null;
  file_name: string | null;
  file_size_bytes: number | null;
  file_mime_type: LearningResourceFileMimeType | null;
  created_at: string;
  updated_at: string;
};

export const learningResourceRecordSchema = z
  .object({
    id: z.string().uuid(),
    title: z.string().min(1),
    description: z.string().nullable(),
    resource_type: z.enum(learningResourceTypes),
    external_url: z.string().nullable(),
    module_name: z.string().nullable(),
    topic: z.string().nullable(),
    skill: z.string().nullable(),
    added_on: z.iso.date(),
    personal_notes: z.string().nullable(),
    file_path: z.string().nullable(),
    file_name: z.string().nullable(),
    file_size_bytes: z.number().int().nullable(),
    file_mime_type: z.enum(learningResourceFileMimeTypes).nullable(),
    created_at: z.string().min(1),
    updated_at: z.string().min(1),
  })
  .superRefine((resource, context) => {
    if (resource.resource_type === "file") {
      if (
        !resource.file_path ||
        !resource.file_name ||
        !resource.file_size_bytes ||
        !resource.file_mime_type ||
        !isLearningResourceFilePath(resource.id, resource.file_path, resource.file_mime_type) ||
        resource.external_url !== null
      ) {
        context.addIssue({
          code: "custom",
          message: "Métadonnées de fichier invalides.",
        });
      }
    } else if (
      !resource.external_url ||
      !isSafeLearningResourceUrl(resource.external_url) ||
      resource.file_path !== null ||
      resource.file_name !== null ||
      resource.file_size_bytes !== null ||
      resource.file_mime_type !== null
    ) {
      context.addIssue({
        code: "custom",
        message: "Métadonnées de lien invalide.",
      });
    }
  });

export const learningResourceTypeLabels: Record<LearningResourceType, string> = {
  file: "Document personnel",
  youtube: "Vidéo YouTube",
  article: "Article",
  tutorial: "Tutoriel",
  training_platform: "Plateforme de formation",
  website: "Site web",
  other: "Autre lien",
};

const fileTypes = {
  pdf: {
    mimeType: "application/pdf",
    signature: [0x25, 0x50, 0x44, 0x46, 0x2d],
  },
  doc: {
    mimeType: "application/msword",
    signature: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  },
  docx: {
    mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    signature: [0x50, 0x4b, 0x03, 0x04],
  },
  ppt: {
    mimeType: "application/vnd.ms-powerpoint",
    signature: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  },
  pptx: {
    mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    signature: [0x50, 0x4b, 0x03, 0x04],
  },
  xls: {
    mimeType: "application/vnd.ms-excel",
    signature: [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1],
  },
  xlsx: {
    mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    signature: [0x50, 0x4b, 0x03, 0x04],
  },
  jpg: {
    mimeType: "image/jpeg",
    signature: [0xff, 0xd8, 0xff],
  },
  jpeg: {
    mimeType: "image/jpeg",
    signature: [0xff, 0xd8, 0xff],
  },
  png: {
    mimeType: "image/png",
    signature: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
  },
} as const;

function getFileExtension(fileName: string) {
  return fileName.split(".").at(-1)?.toLowerCase() ?? "";
}

export function getLearningResourceFileMimeType(fileName: string) {
  const extension = getFileExtension(fileName);
  return Object.hasOwn(fileTypes, extension)
    ? fileTypes[extension as keyof typeof fileTypes].mimeType
    : null;
}

export function sanitizeLearningResourceFileName(fileName: string) {
  const trimmed = Array.from(fileName.replace(/[\\/]/g, "_"))
    .filter((character) => {
      const codePoint = character.codePointAt(0) ?? 0;
      return codePoint >= 0x20 && codePoint !== 0x7f;
    })
    .join("")
    .trim();

  return trimmed.slice(0, 255);
}

export function getLearningResourceFileError(file: {
  name: string;
  type: string;
  size: number;
  bytes: Uint8Array;
}) {
  if (file.size <= 0) return "Le fichier est vide.";
  if (file.size > MAX_LEARNING_RESOURCE_FILE_BYTES) {
    return "Le fichier dépasse la limite de 10 Mo.";
  }

  const extension = getFileExtension(file.name);
  if (!Object.hasOwn(fileTypes, extension)) {
    return "Format non accepté. Choisissez PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG/JPEG ou PNG.";
  }

  const expected = fileTypes[extension as keyof typeof fileTypes];
  if (file.type !== expected.mimeType) {
    return "Le type MIME du fichier ne correspond pas à son extension.";
  }
  if (!expected.signature.every((byte, index) => file.bytes[index] === byte)) {
    return "Le contenu réel du fichier ne correspond pas au format annoncé.";
  }

  return null;
}

export function createLearningResourceFilePath(resourceId: string, fileName: string) {
  const extension = getFileExtension(fileName);
  if (!z.string().uuid().safeParse(resourceId).success || !Object.hasOwn(fileTypes, extension)) {
    throw new Error("Identifiant ou format de fichier invalide.");
  }

  return `resources/${resourceId}/${crypto.randomUUID()}.${extension}`;
}

export function isLearningResourceFilePath(resourceId: string, path: string, mimeType: string) {
  if (!z.string().uuid().safeParse(resourceId).success) return false;
  const extension = getFileExtension(path);
  if (!Object.hasOwn(fileTypes, extension)) return false;
  if (fileTypes[extension as keyof typeof fileTypes].mimeType !== mimeType) return false;

  return new RegExp(
    `^resources/${resourceId}/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\\.(pdf|doc|docx|ppt|pptx|xls|xlsx|jpg|jpeg|png)$`,
    "i",
  ).test(path);
}

export function isSafeLearningResourceUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}
