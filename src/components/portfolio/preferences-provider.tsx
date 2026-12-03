import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import type { Language, Theme } from "@/lib/localization";
import { PreferencesContext } from "./preferences-context";

function readPreference(key: string) {
  try {
    return window.localStorage.getItem(key);
  } catch (error) {
    console.error(`Unable to read the "${key}" portfolio preference.`, error);
    return null;
  }
}

function savePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch (error) {
    console.error(`Unable to save the "${key}" portfolio preference.`, error);
  }
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("fr");
  const [theme, setThemeState] = useState<Theme>("light");

  useEffect(() => {
    const savedLanguage = readPreference("coco-language");
    const savedTheme = readPreference("coco-theme");

    if (savedLanguage === "fr" || savedLanguage === "en") {
      setLanguageState(savedLanguage);
    }
    if (savedTheme === "light" || savedTheme === "dark") {
      setThemeState(savedTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dataset["theme"] = theme;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [language, theme]);

  const setLanguage = useCallback((nextLanguage: Language) => {
    savePreference("coco-language", nextLanguage);
    setLanguageState(nextLanguage);
  }, []);

  const setTheme = useCallback((nextTheme: Theme) => {
    savePreference("coco-theme", nextTheme);
    setThemeState(nextTheme);
  }, []);

  const value = useMemo(
    () => ({ language, theme, setLanguage, setTheme }),
    [language, theme, setLanguage, setTheme],
  );

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
