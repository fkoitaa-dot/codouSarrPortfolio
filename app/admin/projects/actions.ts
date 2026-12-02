"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isAllowedMediaReference } from "../../_lib/media-reference";
import { isProjectImagePath } from "../../_lib/project-media";
import { syncProjectSourceDetails, type ProjectTranslation } from "../../_lib/public-projects";
import {
  getProtectedProjectSlugFilter,
  isProtectedProjectSlug,
} from "../../_lib/protected-projects";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import { projectImportCandidates } from "./import-plan";

const nullableText = (maximumLength: number) =>
  z
    .string()
    .trim()
    .max(maximumLength, `Le texte ne peut pas dépasser ${maximumLength} caractères.`)
    .transform((value) => (value.length > 0 ? value : null));

const mediaReference = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine(
    (value) => isAllowedMediaReference(value) || isProjectImagePath(value),
    "Utilisez un chemin local, une URL HTTPS ou une image de projet téléversée.",
  );

const projectSchema = z.object({
  id: z.union([z.literal(""), z.string().uuid()]),
  title: z.string().trim().min(1, "Le titre est obligatoire.").max(160),
  title_en: nullableText(160),
  slug: z
    .string()
    .trim()
    .min(1, "L’identifiant est obligatoire.")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Utilisez des minuscules, chiffres et tirets."),
  category: nullableText(120),
  category_en: nullableText(120),
  short_description: nullableText(1000),
  short_description_en: nullableText(1000),
  description: nullableText(20000),
  description_en: nullableText(20000),
  context: nullableText(2000),
  context_en: nullableText(2000),
  target_audience: nullableText(2000),
  target_audience_en: nullableText(2000),
  cover_image: nullableText(2048).refine(
    (value) => value === null || isAllowedMediaReference(value) || isProjectImagePath(value),
    "Utilisez un chemin local, une URL HTTPS ou une image téléversée pour la couverture.",
  ),
  gallery: z.array(mediaReference).max(50, "La galerie ne peut pas dépasser 50 images."),
  sort_order: z.number().int().min(0).max(100000),
});

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function getValidationMessage(error: z.ZodError) {
  return error.issues[0]?.message ?? "Vérifiez les informations saisies.";
}

function getWriteErrorMessage(error: { code?: string }, operation: string) {
  console.error(`Unable to ${operation} a project.`, error);
  const codeSuffix = error.code ? ` (code Supabase : ${error.code})` : "";

  if (error.code === "23505") {
    return `Cet identifiant est déjà utilisé par un autre projet.${codeSuffix}`;
  }

  return `L’enregistrement a échoué. Vérifiez vos droits et réessayez.${codeSuffix}`;
}

function revalidatePublicProjectPages() {
  revalidatePath("/");
  revalidatePath("/projets/[slug]", "page");
}

export async function saveProjectAction(formData: FormData) {
  const gallery = readField(formData, "gallery")
    .split(/\r?\n/)
    .map((path) => path.trim())
    .filter((path) => path.length > 0);
  const rawSortOrder = readField(formData, "sort_order");
  const sortOrder = rawSortOrder.length > 0 ? Number(rawSortOrder) : 0;

  const parsed = projectSchema.safeParse({
    id: readField(formData, "id"),
    title: readField(formData, "title"),
    title_en: readField(formData, "title_en"),
    slug: readField(formData, "slug"),
    category: readField(formData, "category"),
    category_en: readField(formData, "category_en"),
    short_description: readField(formData, "short_description"),
    short_description_en: readField(formData, "short_description_en"),
    description: readField(formData, "description"),
    description_en: readField(formData, "description_en"),
    context: readField(formData, "context"),
    context_en: readField(formData, "context_en"),
    target_audience: readField(formData, "target_audience"),
    target_audience_en: readField(formData, "target_audience_en"),
    cover_image: readField(formData, "cover_image"),
    gallery,
    sort_order: sortOrder,
  });

  if (!parsed.success) {
    return { status: "error" as const, message: getValidationMessage(parsed.error) };
  }

  const {
    id,
    title_en,
    category_en,
    short_description_en,
    description_en,
    context_en,
    target_audience_en,
    ...project
  } = parsed.data;
  const englishTranslation: ProjectTranslation = {
    title: title_en,
    category: category_en,
    short_description: short_description_en,
    description: description_en,
    context: context_en,
    target_audience: target_audience_en,
  };
  const supabase = await requireAdmin({ allowCookieWrites: true });

  if (id.length > 0) {
    const { data: existingProject, error: readError } = await supabase
      .from("projects")
      .select("source_details")
      .eq("id", id)
      .maybeSingle();

    if (readError) {
      return {
        status: "error" as const,
        message: getWriteErrorMessage(readError, "read project details before updating"),
      };
    }

    if (!existingProject) {
      return {
        status: "error" as const,
        message: "Ce projet est introuvable ou n’est plus accessible.",
      };
    }

    const sourceDetails = syncProjectSourceDetails(
      existingProject.source_details,
      project,
      englishTranslation,
    );
    if (!sourceDetails) {
      return {
        status: "error" as const,
        message:
          "Les détails enregistrés de ce projet sont invalides. Aucune modification n’a été faite.",
      };
    }

    const { data, error } = await supabase
      .from("projects")
      .update({ ...project, source_details: sourceDetails })
      .eq("id", id)
      .select("id")
      .maybeSingle();

    if (error) {
      return {
        status: "error" as const,
        message: getWriteErrorMessage(error, "update"),
      };
    }

    if (!data) {
      return {
        status: "error" as const,
        message: "Ce projet est introuvable ou n’est plus accessible.",
      };
    }
  } else {
    const sourceDetails = syncProjectSourceDetails(null, project, englishTranslation);
    if (!sourceDetails) {
      return {
        status: "error" as const,
        message: "Les détails du projet sont invalides. Aucune modification n’a été faite.",
      };
    }

    const { error } = await supabase.from("projects").insert({
      ...project,
      published: false,
      source_details: sourceDetails,
    });

    if (error) {
      return {
        status: "error" as const,
        message: getWriteErrorMessage(error, "insert"),
      };
    }
  }

  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePublicProjectPages();

  return { status: "success" as const, message: "Projet enregistré." };
}

export async function setProjectPublication(projectId: string, published: boolean) {
  if (!z.string().uuid().safeParse(projectId).success) {
    return { status: "error" as const, message: "Identifiant de projet invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("projects")
    .update({ published })
    .eq("id", projectId)
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      status: "error" as const,
      message: getWriteErrorMessage(error, "change publication status for"),
    };
  }

  if (!data) {
    return {
      status: "error" as const,
      message: "Ce projet est introuvable ou n’est plus accessible.",
    };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePublicProjectPages();

  return {
    status: "success" as const,
    message: published ? "Projet publié." : "Projet dépublié.",
  };
}

export async function deleteProjectAction(projectId: string) {
  if (!z.string().uuid().safeParse(projectId).success) {
    return { status: "error" as const, message: "Identifiant de projet invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data: existingProject, error: readError } = await supabase
    .from("projects")
    .select("slug")
    .eq("id", projectId)
    .maybeSingle();

  if (readError) {
    return {
      status: "error" as const,
      message: getWriteErrorMessage(readError, "check before deleting"),
    };
  }
  if (!existingProject) {
    return { status: "error" as const, message: "Ce projet n’est plus accessible." };
  }
  if (isProtectedProjectSlug(existingProject.slug)) {
    return {
      status: "error" as const,
      message: "Ce projet historique est protégé et ne peut pas être supprimé.",
    };
  }

  const { data, error } = await supabase
    .from("projects")
    .delete()
    .eq("id", projectId)
    .not("slug", "in", getProtectedProjectSlugFilter())
    .select("id")
    .maybeSingle();

  if (error) {
    return {
      status: "error" as const,
      message: getWriteErrorMessage(error, "delete"),
    };
  }
  if (!data) {
    return {
      status: "error" as const,
      message: "Le projet a changé ou n’est plus accessible. Actualisez la liste et réessayez.",
    };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/admin");
  revalidatePublicProjectPages();

  return {
    status: "success" as const,
    message: "Projet supprimé. Les fichiers Storage ont été conservés.",
  };
}

export async function importPortfolioProjectsAction(formData: FormData) {
  const supabase = await requireAdmin({ allowCookieWrites: true });

  if (formData.get("confirmation") !== "IMPORTER LES PROJETS") {
    return {
      status: "error" as const,
      message: "Saisissez exactement « IMPORTER LES PROJETS » pour confirmer.",
    };
  }

  const sourceSlugs = new Set<string>();
  for (const project of projectImportCandidates) {
    if (sourceSlugs.has(project.slug)) {
      return {
        status: "error" as const,
        message: `Le slug source « ${project.slug} » est dupliqué. Aucun projet n’a été importé.`,
      };
    }
    sourceSlugs.add(project.slug);
  }

  const { error: schemaError } = await supabase.from("projects").select("source_details").limit(0);

  if (schemaError) {
    console.error("Project import schema preflight failed.", schemaError);
    return {
      status: "error" as const,
      message: `La colonne source_details n’est pas accessible. Code Supabase : ${schemaError.code}. Aucun projet n’a été importé.`,
    };
  }

  const projectsToInsert = [];
  const skippedSlugs = [];

  for (const project of projectImportCandidates) {
    const { data: existingProject, error } = await supabase
      .from("projects")
      .select("id")
      .eq("slug", project.slug)
      .maybeSingle();

    if (error) {
      console.error(`Unable to check project slug "${project.slug}" before import.`, error);
      return {
        status: "error" as const,
        message: `Impossible de vérifier le slug « ${project.slug} ». Code Supabase : ${error.code}. Aucun projet n’a été importé.`,
      };
    }

    if (existingProject) {
      skippedSlugs.push(project.slug);
    } else {
      projectsToInsert.push(project);
    }
  }

  if (projectsToInsert.length === 0) {
    revalidatePath("/admin/projects");
    revalidatePath("/admin/projects/import-preview");
    return {
      status: "success" as const,
      message: "Aucun nouveau projet à importer ; tous les slugs sont déjà présents.",
      insertedSlugs: [],
      skippedSlugs,
    };
  }

  const { error } = await supabase.from("projects").insert(projectsToInsert);

  if (error) {
    console.error("Portfolio project import failed.", error);
    const explanation =
      error.code === "23505"
        ? "Un slug a été ajouté entre la vérification et l’insertion. Le lot n’a pas été importé ; actualisez l’aperçu."
        : "L’import a échoué. Le lot n’a pas été importé.";

    return {
      status: "error" as const,
      message: `${explanation} Code Supabase : ${error.code}.`,
    };
  }

  revalidatePath("/admin/projects");
  revalidatePath("/admin/projects/import-preview");
  revalidatePath("/admin");

  return {
    status: "success" as const,
    message: `${projectsToInsert.length} projet(s) importé(s) en brouillon.`,
    insertedSlugs: projectsToInsert.map((project) => project.slug),
    skippedSlugs,
  };
}
