"use client";

import { Moon, Sun } from "lucide-react";

import { messages } from "../_lib/localization";
import { usePreferences } from "./preferences-provider";

export function PreferencesControls() {
  const { language, theme, siteSettings, setLanguage, setTheme } = usePreferences();
  const copy = messages[language];
  const nextTheme = theme === "dark" ? "light" : "dark";
  const availableLanguages = siteSettings?.available_languages ?? ["fr", "en"];

  return (
    <div className="preferences-controls">
      <div className="language-switcher" role="group" aria-label={copy.preferences.language}>
        <button
          type="button"
          aria-pressed={language === "fr"}
          disabled={!availableLanguages.includes("fr")}
          onClick={() => setLanguage("fr")}
        >
          FR
        </button>
        <button
          type="button"
          aria-pressed={language === "en"}
          disabled={!availableLanguages.includes("en")}
          onClick={() => setLanguage("en")}
        >
          EN
        </button>
      </div>
      <button
        type="button"
        className="theme-mode-toggle"
        aria-label={theme === "dark" ? copy.preferences.lightMode : copy.preferences.darkMode}
        title={theme === "dark" ? copy.preferences.lightMode : copy.preferences.darkMode}
        onClick={() => setTheme(nextTheme)}
      >
        {theme === "dark" ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
      </button>
    </div>
  );
}
