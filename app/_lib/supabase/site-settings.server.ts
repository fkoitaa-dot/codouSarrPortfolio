// eslint-disable-next-line no-restricted-imports -- This loader uses a server-only Supabase client.
import "server-only";

import { z } from "zod";

import type { PublicSiteSettings } from "../site-settings";
import { createSupabaseServiceClient } from "./service.server";

const publicSettingsSchema = z.object({
  site_name_fr: z.string().nullable(),
  site_name_en: z.string().nullable(),
  logo_url: z.string().nullable(),
  favicon_url: z.string().nullable(),
  general_info_fr: z.string().nullable(),
  general_info_en: z.string().nullable(),
  available_languages: z.array(z.enum(["fr", "en"])).min(1),
  seo_title_fr: z.string().nullable(),
  seo_title_en: z.string().nullable(),
  seo_description_fr: z.string().nullable(),
  seo_description_en: z.string().nullable(),
  og_image_url: z.string().nullable(),
  social_links: z.record(z.string(), z.string()).nullable(),
  default_theme: z.enum(["light", "dark"]),
});

const publicSettingsColumns =
  "site_name_fr, site_name_en, logo_url, favicon_url, general_info_fr, general_info_en, available_languages, seo_title_fr, seo_title_en, seo_description_fr, seo_description_en, og_image_url, social_links, default_theme";

export async function loadPublicSiteSettings(): Promise<{
  settings: PublicSiteSettings | null;
  error: string | null;
}> {
  try {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select(publicSettingsColumns)
      .eq("singleton", true)
      .maybeSingle();

    if (error) {
      console.error("Unable to load public site settings on the server.", error);
      return { settings: null, error: "Les paramètres publics du site sont indisponibles." };
    }

    if (!data) return { settings: null, error: null };

    const parsed = publicSettingsSchema.safeParse(data);
    if (!parsed.success) {
      console.error("Supabase returned unexpected public site settings.", parsed.error.issues);
      return { settings: null, error: "Le format des paramètres du site est invalide." };
    }

    return { settings: parsed.data, error: null };
  } catch (error) {
    console.error("Unable to initialize the server-only site settings client.", error);
    return {
      settings: null,
      error: "La configuration serveur des paramètres du site est absente.",
    };
  }
}
