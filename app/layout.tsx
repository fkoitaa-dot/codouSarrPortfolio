import type { Metadata } from "next";
import type { ReactNode } from "react";

import "../src/styles.css";
import "./theme.css";
import { getServerPreferences } from "./_lib/preferences";
import { loadPublicSiteSettings } from "./_lib/supabase/site-settings.server";
import { PreferencesProvider } from "./_components/preferences-provider";

export async function generateMetadata(): Promise<Metadata> {
  const { settings, error } = await loadPublicSiteSettings();
  if (error) console.error("Using the existing metadata because site settings are unavailable.");

  const { language } = await getServerPreferences(settings);
  const fallbackTitle =
    language === "en"
      ? "COCO — Codou Sarr, Versatile Digital Specialist"
      : "COCO — Codou Sarr, Référente digitale polyvalente";
  const fallbackDescription =
    language === "en"
      ? "Explore COCO, Codou Sarr's portfolio in digital communication, graphic design, audiovisual production, UI/UX and digital innovation."
      : "Découvrez COCO, le portfolio de Codou Sarr : communication digitale, design graphique, audiovisuel, UI/UX et innovation numérique.";
  const title =
    (language === "en" ? settings?.seo_title_en : settings?.seo_title_fr) ||
    (language === "en" ? settings?.site_name_en : settings?.site_name_fr) ||
    fallbackTitle;
  const description =
    (language === "en" ? settings?.seo_description_en : settings?.seo_description_fr) ||
    (language === "en" ? settings?.general_info_en : settings?.general_info_fr) ||
    fallbackDescription;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: settings?.og_image_url ? [settings.og_image_url] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      images: settings?.og_image_url ? [settings.og_image_url] : undefined,
    },
    icons: { icon: settings?.favicon_url || "/images/favicon.png" },
  };
}

export default async function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const { settings, error } = await loadPublicSiteSettings();
  if (error)
    console.error("Using existing public site defaults because site settings are unavailable.");
  const { language, theme } = await getServerPreferences(settings);

  return (
    <html lang={language} className={theme === "dark" ? "dark" : undefined} data-theme={theme}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Poppins:wght@400;500;600&display=swap"
        />
      </head>
      <body>
        <PreferencesProvider
          initialLanguage={language}
          initialTheme={theme}
          siteSettings={settings}
        >
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
