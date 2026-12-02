"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { logoUrl, navigation } from "@/lib/portfolio";
import { messages } from "../_lib/localization";
import { CvButton } from "./cv-button";
import { PreferencesControls } from "./preferences-controls";
import { usePreferences } from "./preferences-provider";

export const headerNavigation = [
  ...navigation.filter((item) => item.id !== "contact"),
  { id: "certifications" as const, label: "Certifications" },
  ...navigation.filter((item) => item.id === "contact"),
];

export function PortfolioHeader({ cvUrl = null }: { cvUrl?: string | null }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("accueil");
  const pathname = usePathname();
  const { language, siteSettings } = usePreferences();
  const copy = messages[language];
  const siteName =
    (language === "en" ? siteSettings?.site_name_en : siteSettings?.site_name_fr) || "COCO";

  useEffect(() => {
    if (pathname !== "/") return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-15% 0px -60% 0px", threshold: 0 },
    );

    for (const item of headerNavigation) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }

    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <a href="#main" className="skip-link">
        {copy.skipToContent}
      </a>
      <header className="site-header">
        <div className="container-coco header-inner">
          <Link href="/#accueil" aria-label={`${siteName} — ${copy.nav.accueil}`}>
            <img
              src={siteSettings?.logo_url || logoUrl}
              alt={`${siteName} — Codou Sarr`}
              className="brand-logo"
            />
          </Link>
          <nav
            className="desktop-nav"
            aria-label={language === "en" ? "Main navigation" : "Navigation principale"}
          >
            {headerNavigation.map((item) => (
              <Link
                key={item.id}
                href={`/#${item.id}`}
                className={`nav-link ${pathname === "/" && active === item.id ? "current-section" : ""}`}
                aria-current={pathname === "/" && active === item.id ? "location" : undefined}
              >
                {copy.nav[item.id]}
              </Link>
            ))}
          </nav>
          <div className="header-preferences">
            <PreferencesControls />
          </div>
          <div className="header-cv">
            <CvButton compact url={cvUrl} />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="mobile-toggle"
            aria-label={
              open
                ? language === "en"
                  ? "Close menu"
                  : "Fermer le menu"
                : language === "en"
                  ? "Open menu"
                  : "Ouvrir le menu"
            }
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && (
          <nav
            id="mobile-navigation"
            className="container-coco mobile-nav"
            aria-label={language === "en" ? "Mobile navigation" : "Navigation mobile"}
          >
            {headerNavigation.map((item) => (
              <Link key={item.id} href={`/#${item.id}`} onClick={() => setOpen(false)}>
                {copy.nav[item.id]}
              </Link>
            ))}
            <div className="mobile-preferences">
              <PreferencesControls />
            </div>
            <CvButton url={cvUrl} />
          </nav>
        )}
      </header>
    </>
  );
}
