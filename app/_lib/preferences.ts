import { cookies } from "next/headers";

import type { PublicSiteSettings } from "./site-settings";
import type { Language, Theme } from "./localization";

export async function getServerPreferences(
  siteSettings?: Pick<PublicSiteSettings, "available_languages" | "default_theme"> | null,
): Promise<{ language: Language; theme: Theme }> {
  const cookieStore = await cookies();
  const availableLanguages = siteSettings?.available_languages ?? ["fr", "en"];
  const savedLanguage = cookieStore.get("coco-language")?.value;
  const language =
    (savedLanguage === "fr" || savedLanguage === "en") && availableLanguages.includes(savedLanguage)
      ? savedLanguage
      : (availableLanguages[0] ?? "fr");
  const savedTheme = cookieStore.get("coco-theme")?.value;

  return {
    language,
    theme:
      savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : (siteSettings?.default_theme ?? "light"),
  };
}
