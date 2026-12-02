"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { isAllowedMediaReference } from "../../_lib/media-reference";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";

const nullableText = (limit: number) =>
  z
    .string()
    .trim()
    .max(limit, `Le texte ne peut pas dépasser ${limit} caractères.`)
    .transform((value) => (value ? value : null));

const mediaReference = nullableText(2048).refine(
  (value) => value === null || isAllowedMediaReference(value),
  "Utilisez un chemin local ou une URL HTTPS.",
);

function readField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

const settingsSchema = z.object({
  site_name_fr: nullableText(160),
  site_name_en: nullableText(160),
  logo_url: mediaReference,
  favicon_url: mediaReference,
  general_info_fr: nullableText(3000),
  general_info_en: nullableText(3000),
  available_languages: z.array(z.enum(["fr", "en"])).min(1, "Activez au moins une langue."),
  seo_title_fr: nullableText(180),
  seo_title_en: nullableText(180),
  seo_description_fr: nullableText(500),
  seo_description_en: nullableText(500),
  og_image_url: mediaReference,
  default_theme: z.enum(["light", "dark"]),
  social_links: z
    .array(
      z.object({
        label: z.string().trim().min(1, "Le nom du réseau est obligatoire.").max(60),
        url: z
          .url("Saisissez une URL valide.")
          .max(2048)
          .refine((value) => value.startsWith("https://"), "Les réseaux doivent utiliser HTTPS."),
      }),
    )
    .max(20),
});

export async function saveSiteSettingsAction(formData: FormData) {
  const labels = formData.getAll("social_label");
  const urls = formData.getAll("social_url");
  const socialRows = labels.map((label, index) => ({
    label: typeof label === "string" ? label : "",
    url: typeof urls[index] === "string" ? urls[index] : "",
  }));
  const socialLinks = socialRows.filter(({ label, url }) => label.trim() || url.trim());

  const parsed = settingsSchema.safeParse({
    site_name_fr: readField(formData, "site_name_fr"),
    site_name_en: readField(formData, "site_name_en"),
    logo_url: readField(formData, "logo_url"),
    favicon_url: readField(formData, "favicon_url"),
    general_info_fr: readField(formData, "general_info_fr"),
    general_info_en: readField(formData, "general_info_en"),
    available_languages: formData
      .getAll("available_languages")
      .filter((value): value is "fr" | "en" => value === "fr" || value === "en"),
    seo_title_fr: readField(formData, "seo_title_fr"),
    seo_title_en: readField(formData, "seo_title_en"),
    seo_description_fr: readField(formData, "seo_description_fr"),
    seo_description_en: readField(formData, "seo_description_en"),
    og_image_url: readField(formData, "og_image_url"),
    default_theme: readField(formData, "default_theme"),
    social_links: socialLinks,
  });

  if (!parsed.success) {
    return {
      status: "error" as const,
      message: parsed.error.issues[0]?.message ?? "Vérifiez les paramètres.",
    };
  }

  const links: Record<string, string> = {};
  for (const { label, url } of parsed.data.social_links) {
    const key = label.trim();
    if (
      Object.keys(links).some(
        (existing) => existing.toLocaleLowerCase() === key.toLocaleLowerCase(),
      )
    ) {
      return {
        status: "error" as const,
        message: "Chaque réseau social doit avoir un nom différent.",
      };
    }
    links[key] = url;
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { error } = await supabase.from("site_settings").upsert(
    {
      singleton: true,
      ...parsed.data,
      social_links: links,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "singleton" },
  );

  if (error) {
    console.error("Unable to save site settings.", error);
    return {
      status: "error" as const,
      message: `Les paramètres n’ont pas été enregistrés. Vérifiez le schéma et les droits Supabase${error.code ? ` (code ${error.code})` : ""}.`,
    };
  }

  revalidatePath("/");
  revalidatePath("/projets/[slug]", "page");
  revalidatePath("/admin/site-settings");
  revalidatePath("/admin/maintenance");

  return { status: "success" as const, message: "Paramètres enregistrés." };
}
