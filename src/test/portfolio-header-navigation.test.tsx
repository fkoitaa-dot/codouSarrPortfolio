import { fireEvent, render, screen, within } from "@testing-library/react";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  language: "fr" as "fr" | "en",
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/projets/example",
}));

vi.mock("next/link", async () => {
  const React = await import("react");
  return {
    default: function MockLink({
      href,
      children,
      ...props
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children: ReactNode }) {
      return React.createElement("a", { ...props, href }, children);
    },
  };
});

vi.mock("../../app/_components/preferences-provider", () => ({
  usePreferences: () => ({ language: mocks.language, siteSettings: null }),
}));

vi.mock("../../app/_components/preferences-controls", () => ({
  PreferencesControls: () => null,
}));

vi.mock("../../app/_components/cv-button", () => ({
  CvButton: () => null,
}));

import { PortfolioHeader } from "../../app/_components/portfolio-header";

const expectedLinks = [
  ["Accueil", "Home", "/#accueil"],
  ["À propos", "About", "/#a-propos"],
  ["Compétences", "Skills", "/#competences"],
  ["Projets", "Projects", "/#projets"],
  ["Parcours", "Experience", "/#parcours"],
  ["Certifications", "Certifications", "/#certifications"],
  ["Contact", "Contact", "/#contact"],
];

function expectNavigation(nav: HTMLElement, language: "fr" | "en") {
  const labelIndex = language === "fr" ? 0 : 1;
  const links = within(nav).getAllByRole("link");
  expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual(
    expectedLinks.map((item) => [item[labelIndex], item[2]]),
  );
}

afterEach(() => {
  mocks.language = "fr";
  vi.unstubAllGlobals();
});

describe("public portfolio navigation", () => {
  it("keeps the requested order and working anchors in desktop and mobile menus in both languages", () => {
    const { rerender } = render(<PortfolioHeader />);

    expectNavigation(screen.getByRole("navigation", { name: "Navigation principale" }), "fr");
    fireEvent.click(screen.getByRole("button", { name: "Ouvrir le menu" }));
    expectNavigation(screen.getByRole("navigation", { name: "Navigation mobile" }), "fr");
    fireEvent.click(screen.getByRole("button", { name: "Fermer le menu" }));

    mocks.language = "en";
    rerender(<PortfolioHeader />);
    expectNavigation(screen.getByRole("navigation", { name: "Main navigation" }), "en");
    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expectNavigation(screen.getByRole("navigation", { name: "Mobile navigation" }), "en");
  });
});
