export type SiteLanguage = "fr" | "en";
export type SiteTheme = "light" | "dark";

export type PublicSiteSettings = {
  site_name_fr: string | null;
  site_name_en: string | null;
  logo_url: string | null;
  favicon_url: string | null;
  general_info_fr: string | null;
  general_info_en: string | null;
  available_languages: SiteLanguage[];
  seo_title_fr: string | null;
  seo_title_en: string | null;
  seo_description_fr: string | null;
  seo_description_en: string | null;
  og_image_url: string | null;
  social_links: Record<string, string> | null;
  default_theme: SiteTheme;
};

export type AdminSiteSettings = PublicSiteSettings & {
  maintenance_enabled: boolean;
};
