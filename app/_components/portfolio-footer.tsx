"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { logoUrl, navigation } from "@/lib/portfolio";
import { messages } from "../_lib/localization";
import { usePreferences } from "./preferences-provider";
import { SocialLinks } from "./social-links";

export function PortfolioFooter() {
  const { language, siteSettings } = usePreferences();
  const copy = messages[language];
  const siteName =
    (language === "en" ? siteSettings?.site_name_en : siteSettings?.site_name_fr) || "COCO";
  const generalInfo =
    (language === "en" ? siteSettings?.general_info_en : siteSettings?.general_info_fr) ||
    copy.footer.description;

  return (
    <footer className="site-footer">
      <div className="container-coco">
        <div className="footer-top">
          <div>
            <div>
              <img
                src={siteSettings?.logo_url || logoUrl}
                alt={`${siteName} — Codou Sarr`}
                className="brand-logo"
              />
              <span className="brand-caption">CODOU SARR</span>
            </div>
            <p className="footer-description">{generalInfo}</p>
            <div className="social-row">
              <SocialLinks />
            </div>
          </div>
          <nav
            aria-label={language === "en" ? "Footer navigation" : "Navigation de pied de page"}
            className="footer-nav"
          >
            {navigation.slice(1).map((item) => (
              <Link key={item.id} href={`/#${item.id}`}>
                {copy.nav[item.id]}
              </Link>
            ))}
          </nav>
        </div>
        <div className="footer-bottom">
          <span>© 2026 COCO — Codou Sarr. {copy.footer.rights}</span>
          <span>{copy.footer.signature}</span>
          <Link href="/#accueil" aria-label={copy.footer.backToTop}>
            {copy.footer.backToTop} <ArrowUpRight className="inline size-3" />
          </Link>
        </div>
      </div>
    </footer>
  );
}
