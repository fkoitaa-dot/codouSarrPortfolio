import { Github, Instagram, Link2, Linkedin, Youtube } from "lucide-react";

import { Button } from "@/components/ui/button";
import { legacySocialLinks } from "../_lib/legacy-public-settings";
import { usePreferences } from "./preferences-provider";

export function SocialLinks() {
  const { siteSettings } = usePreferences();
  const links = siteSettings?.social_links
    ? Object.entries(siteSettings.social_links)
    : legacySocialLinks.map(({ label, url }) => [label, url] as const);
  const safeLinks = links.filter(([label, href]) => {
    if (!label.trim() || !href.trim()) return false;
    try {
      return new URL(href).protocol === "https:";
    } catch {
      return false;
    }
  });

  return (
    <>
      {safeLinks.map(([label, href]) => {
        const normalizedLabel = label.toLowerCase();
        const Icon = normalizedLabel.includes("linkedin")
          ? Linkedin
          : normalizedLabel.includes("instagram")
            ? Instagram
            : normalizedLabel.includes("github")
              ? Github
              : normalizedLabel.includes("youtube")
                ? Youtube
                : Link2;

        return (
          <Button asChild variant="ghost" size="icon" className="social-link" key={label}>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              title={label}
            >
              <Icon />
            </a>
          </Button>
        );
      })}
    </>
  );
}
