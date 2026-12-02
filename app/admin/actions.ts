"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isAllowedMediaReference } from "../_lib/media-reference";
import { isProfileCvPath } from "../_lib/project-media";
import { requireAdmin } from "../_lib/supabase/require-admin.server";

const nullableText = (maximumLength: number) =>
  z
    .string()
    .trim()
    .max(maximumLength, `Le texte ne peut pas dépasser ${maximumLength} caractères.`)
    .transform((value) => (value.length > 0 ? value : null));

const mediaReference = nullableText(2048).refine(
  (value) => value === null || isAllowedMediaReference(value),
  "Utilisez un chemin local ou une URL HTTPS pour l’image.",
);
const professionalStatus = z
  .enum(["", "employed", "intern", "available", "freelance"])
  .transform((value) => (value === "" ? null : value));

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function writeError(error: { code?: string }, operation: string) {
  console.error(`Unable to ${operation} portfolio content.`, error);
  return {
    status: "error" as const,
    message: `L’enregistrement a échoué. Vérifiez le schéma et vos droits Supabase${error.code ? ` (code ${error.code})` : ""}.`,
  };
}

function revalidatePortfolio(section: string) {
  revalidatePath("/");
  revalidatePath("/projets/[slug]", "page");
  revalidatePath("/admin");
  revalidatePath(section);
}

const profileSchema = z.object({
  id: z.union([z.literal(""), z.string().uuid()]),
  full_name: z.string().trim().min(1, "Le nom est obligatoire.").max(160),
  role: nullableText(240),
  bio: nullableText(5000),
  location: nullableText(200),
  cv_url: nullableText(2048),
  email: z
    .union([z.literal(""), z.email("Saisissez une adresse e-mail valide.")])
    .transform((value) => (value.length > 0 ? value : null)),
  professional_status: professionalStatus,
  show_professional_status: z.enum(["true", "false"]).transform((value) => value === "true"),
  whatsapp: nullableText(40).refine(
    (value) => value === null || (/\d/.test(value) && /^[+()\d\s-]+$/.test(value)),
    "Saisissez un numéro WhatsApp valide.",
  ),
  avatar_url: mediaReference,
});

export async function saveProfileAction(formData: FormData) {
  const parsed = profileSchema.safeParse({
    id: readField(formData, "id"),
    full_name: readField(formData, "full_name"),
    role: readField(formData, "role"),
    bio: readField(formData, "bio"),
    location: readField(formData, "location"),
    cv_url: readField(formData, "cv_url"),
    email: readField(formData, "email"),
    professional_status: readField(formData, "professional_status"),
    show_professional_status: readField(formData, "show_professional_status"),
    whatsapp: readField(formData, "whatsapp"),
    avatar_url: readField(formData, "avatar_url"),
  });

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les informations.",
    };
  }

  const { id, location, cv_url, ...profile } = parsed.data;
  const supabase = await requireAdmin({ allowCookieWrites: true });
  let profileId = id;

  if (cv_url && !isProfileCvPath(cv_url)) {
    if (!id) {
      return {
        status: "error" as const,
        message: "Téléversez le CV dans le stockage privé avant de l’enregistrer.",
      };
    }

    const { data: existingPrivateProfile, error: privateReadError } = await supabase
      .from("profile_private")
      .select("cv_url")
      .eq("profile_id", id)
      .maybeSingle();

    if (privateReadError) return writeError(privateReadError, "read the private CV reference");
    if (existingPrivateProfile?.cv_url !== cv_url) {
      return {
        status: "error" as const,
        message: "Téléversez le CV dans le stockage privé avant de l’enregistrer.",
      };
    }
  }

  if (id) {
    const { data, error } = await supabase
      .from("profile")
      .update(profile)
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) return writeError(error, "update profile");
    if (!data) {
      return {
        status: "error" as const,
        message: "Ce profil n’existe plus ou n’est plus accessible.",
      };
    }
  } else {
    const { data, error } = await supabase
      .from("profile")
      .insert({ ...profile, is_primary: true })
      .select("id")
      .single();
    if (error) return writeError(error, "create profile");
    profileId = data.id;
  }

  const { error: privateError } = await supabase
    .from("profile_private")
    .upsert({ profile_id: profileId, location, cv_url }, { onConflict: "profile_id" });
  if (privateError) {
    console.error("Unable to save private profile information.", privateError);
    return {
      status: "error" as const,
      message: `Les informations publiques ont été enregistrées, mais le lieu et le CV n’ont pas pu l’être${privateError.code ? ` (code ${privateError.code})` : ""}.`,
    };
  }

  revalidatePortfolio("/admin/profile");
  return { status: "success" as const, message: "Profil enregistré." };
}

const skillSchema = z.object({
  id: z.union([z.literal(""), z.string().uuid()]),
  name: z.string().trim().min(1, "Le nom est obligatoire.").max(160),
  category: nullableText(120),
  description: z.string().trim().max(2000, "La description ne peut pas dépasser 2000 caractères."),
  icon: z
    .enum(["", "communication", "design", "video", "ui", "ux", "project", "code"])
    .transform((value) => value),
  level: z
    .union([z.literal(""), z.coerce.number().int().min(0).max(100)])
    .transform((value) => (value === "" ? null : value)),
  sort_order: z.coerce.number().int().min(0).max(100000),
});

export async function saveSkillAction(formData: FormData) {
  const parsed = skillSchema.safeParse({
    id: readField(formData, "id"),
    name: readField(formData, "name"),
    category: readField(formData, "category"),
    description: readField(formData, "description"),
    icon: readField(formData, "icon"),
    level: readField(formData, "level"),
    sort_order: readField(formData, "sort_order"),
  });

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les informations.",
    };
  }

  const { id, ...skill } = parsed.data;
  const supabase = await requireAdmin({ allowCookieWrites: true });

  if (id) {
    const { data, error } = await supabase
      .from("skills")
      .update(skill)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return writeError(error, "update skill");
    if (!data)
      return { status: "error" as const, message: "Cette compétence n’est plus accessible." };
  } else {
    const { error } = await supabase.from("skills").insert({ ...skill, published: false });
    if (error) return writeError(error, "create skill");
  }

  revalidatePortfolio("/admin/skills");
  return { status: "success" as const, message: "Compétence enregistrée." };
}

export async function setSkillPublication(skillId: string, published: boolean) {
  if (!z.string().uuid().safeParse(skillId).success) {
    return { status: "error" as const, message: "Identifiant de compétence invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("skills")
    .update({ published })
    .eq("id", skillId)
    .select("id")
    .maybeSingle();
  if (error) return writeError(error, "change skill publication");
  if (!data) {
    return { status: "error" as const, message: "Cette compétence n’est plus accessible." };
  }

  revalidatePortfolio("/admin/skills");
  return {
    status: "success" as const,
    message: published ? "Compétence publiée." : "Compétence dépubliée.",
  };
}

export async function deleteSkillAction(id: string) {
  if (!z.string().uuid().safeParse(id).success) {
    return { status: "error" as const, message: "Identifiant de compétence invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("skills")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return writeError(error, "delete skill");
  if (!data)
    return { status: "error" as const, message: "Cette compétence n’est plus accessible." };

  revalidatePortfolio("/admin/skills");
  return { status: "success" as const, message: "Compétence supprimée." };
}

const nullableDate = z
  .union([z.literal(""), z.iso.date()])
  .transform((value) => (value.length > 0 ? value : null));

const experienceSchema = z
  .object({
    id: z.union([z.literal(""), z.string().uuid()]),
    title: z.string().trim().min(1, "Le titre est obligatoire.").max(160),
    organization: nullableText(200),
    location: nullableText(200),
    description: nullableText(5000),
    start_date: nullableDate,
    end_date: nullableDate,
    kind: z.enum(["experience", "formation"]),
    sort_order: z.coerce.number().int().min(0).max(100000),
  })
  .refine(({ start_date, end_date }) => !start_date || !end_date || end_date >= start_date, {
    path: ["end_date"],
    message: "La date de fin doit être postérieure à la date de début.",
  });

export async function saveExperienceAction(formData: FormData) {
  const parsed = experienceSchema.safeParse({
    id: readField(formData, "id"),
    title: readField(formData, "title"),
    organization: readField(formData, "organization"),
    location: readField(formData, "location"),
    description: readField(formData, "description"),
    start_date: readField(formData, "start_date"),
    end_date: readField(formData, "end_date"),
    kind: readField(formData, "kind"),
    sort_order: readField(formData, "sort_order"),
  });

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les informations.",
    };
  }

  const { id, ...experience } = parsed.data;
  const supabase = await requireAdmin({ allowCookieWrites: true });

  if (id) {
    const { data, error } = await supabase
      .from("experiences")
      .update(experience)
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) return writeError(error, "update experience");
    if (!data) return { status: "error" as const, message: "Cette entrée n’est plus accessible." };
  } else {
    const { error } = await supabase.from("experiences").insert({
      ...experience,
      published: false,
    });
    if (error) return writeError(error, "create experience");
  }

  revalidatePortfolio("/admin/experiences");
  return { status: "success" as const, message: "Parcours enregistré." };
}

export async function setExperiencePublication(experienceId: string, published: boolean) {
  if (!z.string().uuid().safeParse(experienceId).success) {
    return { status: "error" as const, message: "Identifiant de parcours invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("experiences")
    .update({ published })
    .eq("id", experienceId)
    .select("id")
    .maybeSingle();
  if (error) return writeError(error, "change experience publication");
  if (!data) {
    return { status: "error" as const, message: "Cette entrée n’est plus accessible." };
  }

  revalidatePortfolio("/admin/experiences");
  return {
    status: "success" as const,
    message: published ? "Entrée publiée." : "Entrée dépubliée.",
  };
}

export async function deleteExperienceAction(id: string) {
  if (!z.string().uuid().safeParse(id).success) {
    return { status: "error" as const, message: "Identifiant de parcours invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("experiences")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();
  if (error) return writeError(error, "delete experience");
  if (!data) return { status: "error" as const, message: "Cette entrée n’est plus accessible." };

  revalidatePortfolio("/admin/experiences");
  return { status: "success" as const, message: "Entrée supprimée." };
}
