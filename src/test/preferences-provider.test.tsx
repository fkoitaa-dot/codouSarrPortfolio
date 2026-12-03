import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";

import { PreferencesControls } from "@/components/portfolio/preferences-controls";
import { usePreferences } from "@/components/portfolio/preferences-context";
import { PreferencesProvider } from "@/components/portfolio/preferences-provider";
import { messages } from "@/lib/localization";

function PreferencesStatus() {
  const { language, theme } = usePreferences();
  return <output>{`${language}:${theme}:${messages[language].hero.title}`}</output>;
}

function renderPreferences() {
  return render(
    <PreferencesProvider>
      <PreferencesControls />
      <PreferencesStatus />
    </PreferencesProvider>,
  );
}

afterEach(() => {
  window.localStorage.clear();
  document.documentElement.lang = "fr";
  document.documentElement.dataset["theme"] = "light";
  document.documentElement.classList.remove("dark");
});

describe("Vite portfolio preferences", () => {
  it("switches language and theme, applies them globally, and restores them after remount", async () => {
    const { unmount } = renderPreferences();

    fireEvent.click(screen.getByRole("button", { name: "EN" }));
    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));

    await waitFor(() => {
      expect(screen.getByText("en:dark:Versatile Digital Specialist")).toBeInTheDocument();
      expect(document.documentElement.lang).toBe("en");
      expect(document.documentElement).toHaveClass("dark");
    });
    expect(window.localStorage.getItem("coco-language")).toBe("en");
    expect(window.localStorage.getItem("coco-theme")).toBe("dark");

    unmount();
    renderPreferences();

    await waitFor(() => {
      expect(screen.getByText("en:dark:Versatile Digital Specialist")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Switch to light mode" })).toBeInTheDocument();
      expect(document.documentElement.lang).toBe("en");
      expect(document.documentElement).toHaveClass("dark");
    });
  });

  it("does not read browser storage during server rendering", () => {
    expect(
      renderToString(
        <PreferencesProvider>
          <PreferencesStatus />
        </PreferencesProvider>,
      ),
    ).toContain("fr:light:Référente digitale polyvalente");
  });
});
