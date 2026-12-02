"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  CERTIFICATION_DOCUMENT_BUCKET,
  certificationDocumentMimeTypes,
  getCertificationDocumentError,
  getCertificationDocumentMimeType,
  isCertificationDocumentPath,
  sanitizeCertificationDocumentFileName,
} from "../../_lib/certifications";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";

const nullableText = (maximumLength: number) =>
  z
    .string()
    .trim()
    .max(maximumLength, `Le texte ne peut pas dépasser ${maximumLength} caractères.`)
    .transform((value) => (value.length > 0 ? value : null));

const nullableDate = z
  .union([z.literal(""), z.iso.date()])
  .transform((value) => (value.length > 0 ? value : null));

const certificationSchema = z
  .object({
    id: z.string().uuid("Identifiant de certification invalide."),
    name: z.string().trim().min(1, "Le nom de la certification est obligatoire.").max(180),
    name_en: nullableText(180),
    issuer: nullableText(180),
    issuer_en: nullableText(180),
    description: nullableText(3000),
    description_en: nullableText(3000),
    obtained_on: nullableDate,
    expires_on: nullableDate,
    credential_id: nullableText(180),
    verification_url: z
      .union([z.literal(""), z.url("Saisissez un lien de vérification valide.")])
      .transform((value) => (value.length > 0 ? value : null))
      .refine((value) => value === null || value.startsWith("https://"), {
        message: "Le lien de vérification doit commencer par HTTPS.",
      }),
    document_path: nullableText(512),
    document_name: nullableText(255),
    document_size_bytes: z
      .union([
        z.literal(""),
        z.coerce
          .number()
          .int()
          .min(1)
          .max(10 * 1024 * 1024),
      ])
      .transform((value) => (value === "" ? null : value)),
    document_mime_type: z
      .enum(["", ...certificationDocumentMimeTypes])
      .transform((value) => (value.length > 0 ? value : null)),
    document_is_public: z.enum(["true", "false"]).transform((value) => value === "true"),
    published: z.enum(["true", "false"]).transform((value) => value === "true"),
    sort_order: z.coerce.number().int().min(0).max(100000),
  })
  .refine(
    ({ obtained_on, expires_on }) =>
      obtained_on === null || expires_on === null || expires_on >= obtained_on,
    {
      path: ["expires_on"],
      message: "La date d’expiration doit être postérieure à la date d’obtention.",
    },
  )
  .refine(
    ({ id, document_path, document_name, document_size_bytes, document_mime_type }) =>
      (document_path === null &&
        document_name === null &&
        document_size_bytes === null &&
        document_mime_type === null) ||
      (document_path !== null &&
        document_name !== null &&
        document_size_bytes !== null &&
        document_mime_type !== null &&
        sanitizeCertificationDocumentFileName(document_name) === document_name &&
        getCertificationDocumentMimeType(document_name) === document_mime_type &&
        isCertificationDocumentPath(id, document_path, document_mime_type)),
    {
      path: ["document_path"],
      message: "Le document Storage n’est pas valide pour cette certification.",
    },
  )
  .refine(
    ({ document_is_public, document_path }) => !document_is_public || document_path !== null,
    {
      path: ["document_is_public"],
      message: "Ajoutez un document avant de le rendre public.",
    },
  );

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function writeError(error: { code?: string }, operation: string) {
  console.error(`Unable to ${operation} a certification.`, error);
  return {
    status: "error" as const,
    message: `L’opération a échoué. Vérifiez le schéma et vos droits Supabase${error.code ? ` (code ${error.code})` : ""}.`,
  };
}

function revalidateCertifications() {
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/admin/certifications");
}

async function removeUnreferencedDocument(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  path: string,
) {
  const { data: references, error: referenceError } = await supabase
    .from("certification_private")
    .select("certification_id")
    .eq("document_path", path)
    .limit(1);

  if (referenceError) {
    console.error(
      "Unable to check certification document references before storage cleanup.",
      referenceError,
    );
    return "failed" as const;
  }
  if (references && references.length > 0) return "referenced" as const;

  const { error: removeError } = await supabase.storage
    .from(CERTIFICATION_DOCUMENT_BUCKET)
    .remove([path]);
  if (removeError) {
    console.error("Unable to remove an unreferenced certification document.", removeError);
    return "failed" as const;
  }

  return "removed" as const;
}

async function verifyCertificationDocument(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  document: {
    path: string;
    name: string;
    size: number;
    mimeType: string;
  },
) {
  const { data: file, error } = await supabase.storage
    .from(CERTIFICATION_DOCUMENT_BUCKET)
    .download(document.path);

  if (error || !file) {
    console.error("Unable to verify an uploaded certification document.", error);
    return "Le document n’a pas pu être vérifié dans le stockage privé.";
  }
  if (file.size !== document.size || file.type !== document.mimeType) {
    return "La taille ou le type du document stocké ne correspond pas aux informations reçues.";
  }

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  return getCertificationDocumentError({
    name: document.name,
    size: file.size,
    type: file.type,
    signatureBytes: bytes,
  });
}

export async function saveCertificationAction(formData: FormData) {
  const parsed = certificationSchema.safeParse({
    id: readField(formData, "id"),
    name: readField(formData, "name"),
    name_en: readField(formData, "name_en"),
    issuer: readField(formData, "issuer"),
    issuer_en: readField(formData, "issuer_en"),
    description: readField(formData, "description"),
    description_en: readField(formData, "description_en"),
    obtained_on: readField(formData, "obtained_on"),
    expires_on: readField(formData, "expires_on"),
    credential_id: readField(formData, "credential_id"),
    verification_url: readField(formData, "verification_url"),
    document_path: readField(formData, "document_path"),
    document_name: readField(formData, "document_name"),
    document_size_bytes: readField(formData, "document_size_bytes"),
    document_mime_type: readField(formData, "document_mime_type"),
    document_is_public: readField(formData, "document_is_public"),
    published: readField(formData, "published"),
    sort_order: readField(formData, "sort_order"),
  });

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les informations saisies.",
    };
  }

  const {
    id,
    credential_id,
    document_path,
    document_name,
    document_size_bytes,
    document_mime_type,
    document_is_public,
    ...record
  } = parsed.data;
  const supabase = await requireAdmin({ allowCookieWrites: true });

  const { data: existing, error: existingError } = await supabase
    .from("certifications")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (existingError) return writeError(existingError, "check before saving");

  const { data: existingPrivate, error: privateReadError } = await supabase
    .from("certification_private")
    .select("document_path")
    .eq("certification_id", id)
    .maybeSingle();
  if (privateReadError) return writeError(privateReadError, "read private details before saving");

  if (document_path && document_name && document_size_bytes && document_mime_type) {
    const verificationError = await verifyCertificationDocument(supabase, {
      path: document_path,
      name: document_name,
      size: document_size_bytes,
      mimeType: document_mime_type,
    });
    if (verificationError) {
      return { status: "error" as const, message: verificationError };
    }
  }

  if (existing) {
    const { data, error } = await supabase
      .from("certifications")
      .update(record)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return writeError(error, "update");
    if (!data) {
      return {
        status: "error" as const,
        message: "Cette certification n’existe plus ou n’est plus accessible.",
      };
    }
  } else {
    const { error } = await supabase.from("certifications").insert({ id, ...record });
    if (error) return writeError(error, "create");
  }

  let privateWriteError: { code?: string } | null = null;
  if (credential_id !== null || document_path !== null) {
    const { error } = await supabase.from("certification_private").upsert(
      {
        certification_id: id,
        credential_id,
        document_path,
        document_name,
        document_size_bytes,
        document_mime_type,
        document_is_public,
      },
      { onConflict: "certification_id" },
    );
    privateWriteError = error;
  } else if (existingPrivate) {
    const { error } = await supabase
      .from("certification_private")
      .delete()
      .eq("certification_id", id);
    privateWriteError = error;
  }

  if (privateWriteError) {
    console.error(
      "Public certification fields were saved, but private details could not be saved.",
      privateWriteError,
    );
    if (document_path && document_path !== existingPrivate?.document_path) {
      await removeUnreferencedDocument(supabase, document_path);
    }
    return {
      status: "error" as const,
      message: `Les informations principales sont enregistrées, mais le document ou l’identifiant privé n’a pas pu être sauvegardé${privateWriteError.code ? ` (code ${privateWriteError.code})` : ""}.`,
    };
  }

  const oldPath = existingPrivate?.document_path ?? null;
  if (oldPath && oldPath !== document_path) {
    const cleanupResult = await removeUnreferencedDocument(supabase, oldPath);
    if (cleanupResult === "referenced") {
      revalidateCertifications();
      return {
        status: "success" as const,
        message:
          "Certification enregistrée. L’ancien fichier a été conservé car il est encore référencé.",
      };
    }
    if (cleanupResult === "failed") {
      revalidateCertifications();
      return {
        status: "success" as const,
        message:
          "Certification enregistrée, mais l’ancien fichier n’a pas pu être retiré du stockage.",
      };
    }
  }

  revalidateCertifications();
  return { status: "success" as const, message: "Certification enregistrée." };
}

export async function setCertificationPublication(certificationId: string, published: boolean) {
  if (!z.string().uuid().safeParse(certificationId).success) {
    return { status: "error" as const, message: "Identifiant de certification invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("certifications")
    .update({ published })
    .eq("id", certificationId)
    .select("id")
    .maybeSingle();
  if (error) return writeError(error, "change publication status for");
  if (!data) {
    return {
      status: "error" as const,
      message: "Cette certification n’existe plus ou n’est plus accessible.",
    };
  }

  revalidateCertifications();
  return {
    status: "success" as const,
    message: published ? "Certification publiée." : "Certification dépubliée.",
  };
}

export async function deleteCertificationAction(certificationId: string) {
  if (!z.string().uuid().safeParse(certificationId).success) {
    return { status: "error" as const, message: "Identifiant de certification invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data: privateDetails, error: privateReadError } = await supabase
    .from("certification_private")
    .select("document_path")
    .eq("certification_id", certificationId)
    .maybeSingle();
  if (privateReadError) return writeError(privateReadError, "read private details before deleting");

  const { data, error } = await supabase
    .from("certifications")
    .delete()
    .eq("id", certificationId)
    .select("id")
    .maybeSingle();
  if (error) return writeError(error, "delete");
  if (!data) {
    return {
      status: "error" as const,
      message: "Cette certification n’existe plus ou n’est plus accessible.",
    };
  }

  let message = "Certification supprimée.";
  if (privateDetails?.document_path) {
    const cleanupResult = await removeUnreferencedDocument(supabase, privateDetails.document_path);
    if (cleanupResult === "referenced") {
      message += " Le fichier a été conservé car il est encore référencé.";
    } else if (cleanupResult === "failed") {
      message += " Le fichier Storage n’a pas pu être retiré.";
    }
  }

  revalidateCertifications();
  return { status: "success" as const, message };
}

export async function discardUnreferencedCertificationDocumentAction(
  certificationId: string,
  path: string,
) {
  if (
    !isCertificationDocumentPath(certificationId, path, "application/pdf") &&
    !isCertificationDocumentPath(certificationId, path, "image/jpeg") &&
    !isCertificationDocumentPath(certificationId, path, "image/png") &&
    !isCertificationDocumentPath(certificationId, path, "image/webp")
  ) {
    return { status: "error" as const, message: "Chemin de document invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const cleanupResult = await removeUnreferencedDocument(supabase, path);
  if (cleanupResult === "failed") {
    return {
      status: "error" as const,
      message: "Le document temporaire n’a pas pu être retiré. Il reste privé dans Storage.",
    };
  }

  return {
    status: "success" as const,
    message:
      cleanupResult === "referenced"
        ? "Le fichier est référencé et a été conservé."
        : "Le fichier temporaire a été retiré.",
  };
}
