"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";

import type { Language, Theme } from "../_lib/localization";
import type { PublicSiteSettings } from "../_lib/site-settings";

type PreferencesContextValue = {
  language: Language;
  theme: Theme;
  siteSettings: PublicSiteSettings | null;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

function savePreference(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`;
}

export function PreferencesProvider({
  children,
  initialLanguage,
  initialTheme,
  siteSettings,
}: {
  children: ReactNode;
  initialLanguage: Language;
  initialTheme: Theme;
  siteSettings: PublicSiteSettings | null;
}) {
  const router = useRouter();
  const [language, setLanguageState] = useState(initialLanguage);
  const [theme, setThemeState] = useState(initialTheme);

  const setLanguage = useCallback(
    (nextLanguage: Language) => {
      if (nextLanguage === language) return;
      if (siteSettings && !siteSettings.available_languages.includes(nextLanguage)) {
        return;
      }
      savePreference("coco-language", nextLanguage);
      document.documentElement.lang = nextLanguage;
      setLanguageState(nextLanguage);
      router.refresh();
    },
    [language, router, siteSettings],
  );

  const setTheme = useCallback(
    (nextTheme: Theme) => {
      if (nextTheme === theme) return;
      savePreference("coco-theme", nextTheme);
      document.documentElement.classList.toggle("dark", nextTheme === "dark");
      document.documentElement.dataset["theme"] = nextTheme;
      setThemeState(nextTheme);
    },
    [theme],
  );

  const value = useMemo(
    () => ({ language, theme, siteSettings, setLanguage, setTheme }),
    [language, theme, siteSettings, setLanguage, setTheme],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const preferences = useContext(PreferencesContext);
  if (!preferences) {
    throw new Error("usePreferences must be used within PreferencesProvider.");
  }
  return preferences;
}
