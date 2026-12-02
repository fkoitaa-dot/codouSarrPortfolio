import { z } from "zod";

import type { PortfolioProject } from "@/lib/portfolio";
import { getPublicProjectImageUrl } from "./project-media";

export type ProjectTranslation = Partial<
  Record<
    "title" | "category" | "short_description" | "description" | "context" | "target_audience",
    string | null | undefined
  >
>;
export type ProjectTranslations = { en?: ProjectTranslation | undefined };
export type PublicProject = Omit<PortfolioProject, "category"> & {
  category: string;
  translations?: ProjectTranslations;
};

const galleryItemSchema = z.object({
  src: z.string(),
  alt: z.string(),
  label: z.string(),
});

const projectTranslationSchema = z
  .object({
    title: z.string().nullable().optional(),
    category: z.string().nullable().optional(),
    short_description: z.string().nullable().optional(),
    description: z.string().nullable().optional(),
    context: z.string().nullable().optional(),
    target_audience: z.string().nullable().optional(),
  })
  .partial();

const projectDetailsSchema = z.object({
  slug: z.string().optional(),
  title: z.string().optional(),
  category: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  gallery: z.array(galleryItemSchema).optional(),
  imageLabel: z.string().optional(),
  imageCaption: z.string().optional(),
  provisional: z.boolean().optional(),
  context: z.string().optional(),
  projectType: z.string().optional(),
  presentation: z.string().optional(),
  problem: z.string().optional(),
  audience: z.string().optional(),
  objectives: z.array(z.string()).optional(),
  concept: z.string().optional(),
  role: z.string().optional(),
  responsibilities: z.array(z.string()).optional(),
  process: z.array(z.object({ title: z.string(), description: z.string() })).optional(),
  tools: z
    .array(z.object({ category: z.string(), name: z.string(), usage: z.string() }))
    .optional(),
  deliverables: z.array(z.string()).optional(),
  outcome: z.string().optional(),
  skills: z.array(z.string()).optional(),
  scopeNote: z.string().optional(),
  translations: z
    .object({
      en: projectTranslationSchema.optional(),
    })
    .optional(),
});

export const publishedProjectRowsSchema = z.array(
  z.object({
    slug: z.string(),
    title: z.string(),
    category: z.string().nullable(),
    short_description: z.string().nullable(),
    description: z.string().nullable(),
    context: z.string().nullable(),
    target_audience: z.string().nullable(),
    cover_image: z.string().nullable(),
    gallery: z.array(z.string()),
    source_details: projectDetailsSchema,
    sort_order: z.number().int(),
  }),
);

export type PublishedProjectRow = z.infer<typeof publishedProjectRowsSchema>[number];

type ProjectPrimaryFields = Pick<
  PublishedProjectRow,
  | "slug"
  | "title"
  | "category"
  | "short_description"
  | "description"
  | "context"
  | "target_audience"
  | "cover_image"
>;

export function syncProjectSourceDetails(
  existing: unknown,
  project: ProjectPrimaryFields,
  englishTranslation?: ProjectTranslation,
): Record<string, unknown> | null {
  if (existing !== null && (typeof existing !== "object" || Array.isArray(existing))) {
    return null;
  }

  const sourceDetails = {
    ...(existing ?? {}),
    slug: project.slug,
    title: project.title,
    category: project.category ?? "",
    description: project.short_description ?? "",
    image: project.cover_image ?? "",
    context: project.context ?? "",
    audience: project.target_audience ?? "",
    presentation: project.description ?? "",
  };

  if (!englishTranslation) return sourceDetails;

  const existingDetails =
    typeof existing === "object" && existing !== null ? (existing as Record<string, unknown>) : {};
  const existingTranslations = existingDetails["translations"];
  const translations: Record<string, unknown> =
    typeof existingTranslations === "object" &&
    existingTranslations !== null &&
    !Array.isArray(existingTranslations)
      ? (existingTranslations as Record<string, unknown>)
      : {};
  const existingEnglish = translations["en"];
  const english: Record<string, unknown> =
    typeof existingEnglish === "object" &&
    existingEnglish !== null &&
    !Array.isArray(existingEnglish)
      ? (existingEnglish as Record<string, unknown>)
      : {};

  return {
    ...sourceDetails,
    translations: {
      ...translations,
      en: { ...english, ...englishTranslation },
    },
  };
}

function mapPublishedProject(row: PublishedProjectRow): PublicProject {
  const details = row.source_details;
  const galleryDetails = new Map((details.gallery ?? []).map((image) => [image.src, image]));
  const image = row.cover_image ?? details.image ?? "";

  return {
    slug: row.slug,
    title: row.title,
    category: row.category ?? details.category ?? "",
    description: row.short_description ?? details.description ?? "",
    image: getPublicProjectImageUrl(row.slug, image),
    imageAlt: details.imageAlt ?? row.title,
    gallery: row.gallery.map((src) => {
      const detailsForImage = galleryDetails.get(src);
      return {
        src: getPublicProjectImageUrl(row.slug, src),
        alt: detailsForImage?.alt ?? "",
        label: detailsForImage?.label ?? "",
      };
    }),
    imageLabel: details.imageLabel ?? row.title,
    imageCaption: details.imageCaption ?? "",
    provisional: details.provisional ?? false,
    context: row.context ?? details.context ?? "",
    projectType: details.projectType ?? "",
    presentation: row.description ?? details.presentation ?? "",
    problem: details.problem ?? "",
    audience: row.target_audience ?? details.audience ?? "",
    objectives: details.objectives ?? [],
    concept: details.concept ?? "",
    role: details.role ?? "",
    responsibilities: details.responsibilities ?? [],
    process: details.process ?? [],
    tools: details.tools ?? [],
    deliverables: details.deliverables ?? [],
    outcome: details.outcome ?? "",
    skills: details.skills ?? [],
    scopeNote: details.scopeNote ?? "",
    ...(details.translations ? { translations: details.translations } : {}),
  };
}

export function mapPublishedProjects(publishedRows: PublishedProjectRow[]): PublicProject[] {
  return publishedRows.map(mapPublishedProject);
}
