"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  getLearningResourceFileError,
  getLearningResourceFileMimeType,
  isLearningResourceFilePath,
  isSafeLearningResourceUrl,
  learningResourceTypes,
  LEARNING_RESOURCE_BUCKET,
  sanitizeLearningResourceFileName,
} from "../../_lib/learning-resources";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";

const nullableText = (limit: number) =>
  z
    .string()
    .trim()
    .max(limit, `Le texte ne peut pas dépasser ${limit} caractères.`)
    .transform((value) => (value ? value : null));

const nullableFileSize = z
  .union([
    z.literal(""),
    z.coerce
      .number()
      .int()
      .min(1)
      .max(10 * 1024 * 1024),
  ])
  .transform((value) => (value === "" ? null : value));

const resourceSchema = z
  .object({
    id: z.string().uuid("Identifiant de ressource invalide."),
    title: z.string().trim().min(1, "Le titre est obligatoire.").max(180),
    description: nullableText(3000),
    resource_type: z.enum(learningResourceTypes),
    external_url: z
      .union([z.literal(""), z.url("Saisissez une URL valide.")])
      .transform((value) => (value ? value : null))
      .refine((value) => value === null || isSafeLearningResourceUrl(value), {
        message: "Utilisez une URL HTTPS valide, sans identifiant ni mot de passe.",
      }),
    module_name: nullableText(120),
    topic: nullableText(120),
    skill: nullableText(120),
    added_on: z.iso.date(),
    personal_notes: nullableText(5000),
    file_path: nullableText(512),
    file_name: nullableText(255),
    file_size_bytes: nullableFileSize,
    file_mime_type: z
      .union([
        z.literal(""),
        z.enum([
          "application/pdf",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-powerpoint",
          "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "image/jpeg",
          "image/png",
        ]),
      ])
      .transform((value) => (value ? value : null)),
  })
  .superRefine((resource, context) => {
    const hasCompleteFile =
      resource.file_path !== null &&
      resource.file_name !== null &&
      resource.file_size_bytes !== null &&
      resource.file_mime_type !== null &&
      sanitizeLearningResourceFileName(resource.file_name) === resource.file_name &&
      getLearningResourceFileMimeType(resource.file_name) === resource.file_mime_type &&
      isLearningResourceFilePath(resource.id, resource.file_path, resource.file_mime_type);

    if (resource.resource_type === "file") {
      if (!hasCompleteFile || resource.external_url !== null) {
        context.addIssue({
          code: "custom",
          path: ["file_path"],
          message: "Téléversez un fichier valide pour cette ressource.",
        });
      }
    } else if (
      resource.external_url === null ||
      resource.file_path !== null ||
      resource.file_name !== null ||
      resource.file_size_bytes !== null ||
      resource.file_mime_type !== null
    ) {
      context.addIssue({
        code: "custom",
        path: ["external_url"],
        message: "Une ressource externe doit avoir une URL HTTPS et aucun fichier.",
      });
    }
  });

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function actionError(error: { code?: string }, operation: string) {
  console.error(`Unable to ${operation} a personal learning resource.`, error);
  return {
    status: "error" as const,
    message: `L’opération a échoué. Vérifiez le schéma et vos droits Supabase${error.code ? ` (code ${error.code})` : ""}.`,
  };
}

async function removeUnreferencedFile(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  path: string,
) {
  const { data: references, error: referenceError } = await supabase
    .from("personal_learning_resources")
    .select("id")
    .eq("file_path", path)
    .limit(1);

  if (referenceError) {
    console.error("Unable to check learning resource file references.", referenceError);
    return "failed" as const;
  }
  if (references && references.length > 0) return "referenced" as const;

  const { error: removeError } = await supabase.storage
    .from(LEARNING_RESOURCE_BUCKET)
    .remove([path]);
  if (removeError) {
    console.error("Unable to remove an unreferenced learning resource file.", removeError);
    return "failed" as const;
  }

  return "removed" as const;
}

function revalidateLearningResources() {
  revalidatePath("/admin");
  revalidatePath("/admin/learning-resources");
}

async function verifyLearningResourceFile(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  resource: {
    id: string;
    file_path: string;
    file_name: string;
    file_size_bytes: number;
    file_mime_type: string;
  },
) {
  const { data: file, error } = await supabase.storage
    .from(LEARNING_RESOURCE_BUCKET)
    .download(resource.file_path);

  if (error || !file) {
    console.error("Unable to verify an uploaded learning resource file.", error);
    return "Le fichier n’a pas pu être vérifié dans le stockage privé.";
  }
  if (file.size !== resource.file_size_bytes || file.type !== resource.file_mime_type) {
    return "La taille ou le type du fichier stocké ne correspond pas aux informations reçues.";
  }

  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  return getLearningResourceFileError({
    name: resource.file_name,
    type: file.type,
    size: file.size,
    bytes,
  });
}

export async function saveLearningResourceAction(formData: FormData) {
  const parsed = resourceSchema.safeParse({
    id: readField(formData, "id"),
    title: readField(formData, "title"),
    description: readField(formData, "description"),
    resource_type: readField(formData, "resource_type"),
    external_url: readField(formData, "external_url"),
    module_name: readField(formData, "module_name"),
    topic: readField(formData, "topic"),
    skill: readField(formData, "skill"),
    added_on: readField(formData, "added_on"),
    personal_notes: readField(formData, "personal_notes"),
    file_path: readField(formData, "file_path"),
    file_name: readField(formData, "file_name"),
    file_size_bytes: readField(formData, "file_size_bytes"),
    file_mime_type: readField(formData, "file_mime_type"),
  });

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies.",
    };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data: existing, error: existingError } = await supabase
    .from("personal_learning_resources")
    .select("id, file_path")
    .eq("id", parsed.data.id)
    .maybeSingle();

  if (existingError) return actionError(existingError, "check before saving");

  if (
    parsed.data.resource_type === "file" &&
    parsed.data.file_path &&
    parsed.data.file_name &&
    parsed.data.file_size_bytes &&
    parsed.data.file_mime_type
  ) {
    const verificationError = await verifyLearningResourceFile(supabase, {
      id: parsed.data.id,
      file_path: parsed.data.file_path,
      file_name: parsed.data.file_name,
      file_size_bytes: parsed.data.file_size_bytes,
      file_mime_type: parsed.data.file_mime_type,
    });
    if (verificationError) {
      return { status: "error" as const, message: verificationError };
    }
  }

  const { error: saveError } = existing
    ? await supabase
        .from("personal_learning_resources")
        .update(parsed.data)
        .eq("id", parsed.data.id)
    : await supabase.from("personal_learning_resources").insert(parsed.data);

  if (saveError) return actionError(saveError, existing ? "update" : "create");

  const oldPath = existing?.file_path ?? null;
  if (oldPath && oldPath !== parsed.data.file_path) {
    const cleanupResult = await removeUnreferencedFile(supabase, oldPath);
    if (cleanupResult === "failed" || cleanupResult === "referenced") {
      revalidateLearningResources();
      return {
        status: "success" as const,
        message:
          cleanupResult === "referenced"
            ? "Ressource enregistrée. L’ancien fichier reste conservé car il est encore référencé."
            : "Ressource enregistrée, mais l’ancien fichier privé n’a pas pu être retiré.",
      };
    }
  }

  revalidateLearningResources();
  return { status: "success" as const, message: "Ressource enregistrée." };
}

export async function deleteLearningResourceAction(resourceId: string) {
  if (!z.string().uuid().safeParse(resourceId).success) {
    return { status: "error" as const, message: "Identifiant de ressource invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data: existing, error: readError } = await supabase
    .from("personal_learning_resources")
    .select("file_path")
    .eq("id", resourceId)
    .maybeSingle();
  if (readError) return actionError(readError, "read before deleting");
  if (!existing) {
    return { status: "error" as const, message: "Cette ressource n’existe plus." };
  }

  const { data: deleted, error: deleteError } = await supabase
    .from("personal_learning_resources")
    .delete()
    .eq("id", resourceId)
    .select("id")
    .maybeSingle();
  if (deleteError) return actionError(deleteError, "delete");
  if (!deleted) {
    return { status: "error" as const, message: "Cette ressource n’a pas pu être supprimée." };
  }

  let message = "Ressource supprimée.";
  if (existing.file_path) {
    const cleanupResult = await removeUnreferencedFile(supabase, existing.file_path);
    if (cleanupResult === "referenced") {
      message += " Le fichier reste conservé car il est encore référencé.";
    } else if (cleanupResult === "failed") {
      message += " Le fichier privé n’a pas pu être retiré du stockage.";
    }
  }

  revalidateLearningResources();
  return { status: "success" as const, message };
}
