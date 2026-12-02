"use client";

import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Clapperboard,
  Code2,
  GraduationCap,
  Mail,
  Megaphone,
  MessageCircle,
  MousePointer2,
  Palette,
  PanelsTopLeft,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { timeline as localTimeline } from "@/lib/portfolio";
import {
  localizeSkill,
  localizeTimeline,
  messages,
  resolveTimelineKind,
  type Language,
} from "../_lib/localization";
import type { PublicProject } from "../_lib/public-projects";
import type {
  PublicCertification,
  PublicExperience,
  PublicProfile,
  PublicSkill,
} from "../_lib/public-content-types";
import { CertificationsSection } from "./certifications-section";
import { LocalizedContactForm } from "./localized-contact-form";
import { CvButton } from "./cv-button";
import { ProfessionalStatusBadge } from "./professional-status-badge";
import { PortfolioLayout } from "./portfolio-layout";
import { ProjectsSection } from "./projects-section";
import { SocialLinks } from "./social-links";
import { usePreferences } from "./preferences-provider";

const skillIcons: Record<string, LucideIcon> = {
  communication: Megaphone,
  design: Palette,
  video: Clapperboard,
  ui: PanelsTopLeft,
  ux: MousePointer2,
  project: Workflow,
  code: Code2,
};

function Portrait({
  about = false,
  language,
  profile,
}: {
  about?: boolean;
  language: Language;
  profile: PublicProfile | null;
}) {
  return (
    <div className={`portrait-placeholder portrait-photo ${about ? "about-photo" : ""}`}>
      {profile?.avatar_url ? (
        <img
          src={profile.avatar_url}
          alt={
            language === "en"
              ? `Professional portrait of ${profile.full_name}`
              : `Portrait professionnel de ${profile.full_name}`
          }
          width="1536"
          height="1920"
          loading={about ? "lazy" : "eager"}
          fetchPriority={about ? "auto" : "high"}
        />
      ) : null}
    </div>
  );
}

function formatExperiencePeriod(item: PublicExperience, language: Language) {
  if (item.period_text) return item.period_text;
  const start = item.start_date?.slice(0, 4);
  const end = item.end_date?.slice(0, 4);
  if (!start && !end) {
    return localTimeline.find((entry) => entry.title === item.title)?.period ?? "";
  }
  if (start && end) return `${start} – ${end}`;
  if (start) return `${start} – ${messages[language].dataStatus.current}`;
  return end ?? "";
}

export function HomeContent({
  projects,
  projectError,
  profile,
  skills,
  experiences,
  certifications,
  contentErrors,
}: {
  projects: PublicProject[];
  projectError: boolean;
  profile: PublicProfile | null;
  skills: PublicSkill[];
  experiences: PublicExperience[];
  certifications: PublicCertification[];
  contentErrors: { profile: boolean; skills: boolean; experiences: boolean };
}) {
  const { language } = usePreferences();
  const copy = messages[language];
  const publicCvUrl = profile?.cv_url ?? null;
  const localizedSkills = skills.map((skill) =>
    localizeSkill(
      {
        ...skill,
        title: skill.name,
        description: skill.description ?? "",
      },
      language,
    ),
  );
  const localizedTimeline = experiences.map((item) =>
    localizeTimeline(
      {
        ...item,
        title: item.title,
        kind: resolveTimelineKind(item.title, item.kind),
        place: [item.organization, item.location].filter(Boolean).join(", "),
        period: formatExperiencePeriod(item, language),
      },
      language,
    ),
  );
  const profileRole = profile?.role === messages.fr.hero.title ? copy.hero.title : profile?.role;
  const savedBio = profile?.bio?.trim() ?? "";
  const savedParagraphs = savedBio
    ? savedBio.split(/\r?\n\s*\r?\n/).filter((paragraph) => paragraph.length > 0)
    : [];
  const isOriginalBio =
    savedParagraphs.length === messages.fr.about.paragraphs.length &&
    savedParagraphs.every((paragraph, index) => paragraph === messages.fr.about.paragraphs[index]);
  const aboutParagraphs =
    language === "en" && isOriginalBio ? messages.en.about.paragraphs : savedParagraphs;
  const latestEducation = localizedTimeline.find((item) => item.kind === "formation");

  return (
    <PortfolioLayout cvUrl={publicCvUrl}>
      <main id="main">
        <section id="accueil" className="hero">
          <div className="container-coco">
            <div className="hero-grid">
              <div>
                <p className="eyebrow portfolio-eyebrow">{copy.hero.eyebrow}</p>
                <h1>
                  {profile?.full_name ??
                    (contentErrors.profile ? copy.dataStatus.error : copy.dataStatus.empty)}
                  {profile ? <span className="text-primary">.</span> : null}
                </h1>
                {profileRole ? <p className="hero-title">{profileRole}</p> : null}
                <p className="hero-copy">{copy.hero.copy}</p>
                <div className="hero-actions">
                  <Button asChild>
                    <Link href="/#projets">
                      {copy.hero.projects} <ArrowUpRight />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/#contact">
                      {copy.hero.contact} <ArrowUpRight />
                    </Link>
                  </Button>
                </div>
                <div className="hero-signature">
                  <span className="signature-line" />
                  {copy.hero.signature}
                </div>
              </div>
              <div>
                <Portrait language={language} profile={profile} />
                <div className="portrait-caption">
                  {profile?.full_name ? <span>{profile.full_name}</span> : null}
                  <span>{copy.hero.caption}</span>
                </div>
              </div>
            </div>
            <div className="hero-bottom">
              <p>{copy.hero.expertise.join(" · ")}</p>
              <Link href="/#a-propos" className="scroll-link">
                {copy.hero.introduction} <ArrowDown className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        <div className="expertise-strip">
          <div className="container-coco expertise-items">
            {copy.hero.expertise.map((label) => (
              <span key={label}>
                <Sparkles strokeWidth={1.5} />
                {label}
              </span>
            ))}
          </div>
        </div>

        <section id="a-propos" className="section section-white">
          <div className="container-coco about-grid">
            <Portrait about language={language} profile={profile} />
            <div className="about-copy">
              <p className="eyebrow">{copy.about.eyebrow}</p>
              <h2>
                {copy.about.headingFirst}
                <br />
                <em>{copy.about.headingSecond}</em>
              </h2>
              {contentErrors.profile ? <p role="alert">{copy.dataStatus.error}</p> : null}
              {!contentErrors.profile && !profile ? (
                <p role="status">{copy.dataStatus.empty}</p>
              ) : null}
              {aboutParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <ProfessionalStatusBadge
                status={profile?.professional_status ?? null}
                show={profile?.show_professional_status === true}
                language={language}
              />
              <div className="about-facts">
                <div>
                  <span className="fact-label">{copy.about.profileLabel}</span>
                  <span className="fact-value">{profileRole ?? "—"}</span>
                </div>
                <div>
                  <span className="fact-label">{copy.about.educationLabel}</span>
                  <span className="fact-value">
                    {[latestEducation?.place, latestEducation?.period]
                      .filter(Boolean)
                      .join(" · ") || "—"}
                  </span>
                </div>
              </div>
              <div className="mt-8">
                <CvButton url={publicCvUrl} />
              </div>
            </div>
          </div>
        </section>

        <section id="competences" className="section">
          <div className="container-coco">
            <div className="section-head">
              <p className="eyebrow">{copy.skills.eyebrow}</p>
              <h2>
                {copy.skills.headingFirst}
                <br />
                <em>{copy.skills.headingSecond}</em>
              </h2>
              <p className="section-intro">{copy.skills.intro}</p>
            </div>
            <div className="skills-grid">
              {contentErrors.skills ? <p role="alert">{copy.dataStatus.error}</p> : null}
              {!contentErrors.skills && localizedSkills.length === 0 ? (
                <p role="status">{copy.dataStatus.empty}</p>
              ) : null}
              {localizedSkills.map((skill) => {
                const Icon = skillIcons[skill.icon ?? ""] ?? Sparkles;
                return (
                  <article className="skill" key={skill.id}>
                    <div className="skill-icon">
                      <Icon strokeWidth={1.5} className="size-6" />
                    </div>
                    <div>
                      <h3>{skill.title}</h3>
                      {skill.description ? <p>{skill.description}</p> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <ProjectsSection projects={projects} error={projectError} />

        <section id="parcours" className="section">
          <div className="container-coco">
            <div className="section-head">
              <p className="eyebrow">{copy.journey.eyebrow}</p>
              <h2>
                {copy.journey.headingFirst}
                <br />
                <em>{copy.journey.headingSecond}</em>
              </h2>
              <p className="section-intro">{copy.journey.intro}</p>
            </div>
            <div className="timeline">
              {contentErrors.experiences ? <p role="alert">{copy.dataStatus.error}</p> : null}
              {!contentErrors.experiences && localizedTimeline.length === 0 ? (
                <p role="status">{copy.dataStatus.empty}</p>
              ) : null}
              {localizedTimeline.map((item) => {
                const Icon = item.kind === "formation" ? GraduationCap : BriefcaseBusiness;
                return (
                  <article key={item.id} className="timeline-item">
                    <div className="timeline-icon">
                      <Icon className="size-5" strokeWidth={1.5} />
                    </div>
                    <div className="timeline-content">
                      <span className="fact-label">
                        {item.period ? `${item.period} · ` : ""}
                        {item.kind === "formation"
                          ? copy.journey.education
                          : copy.journey.experience}
                      </span>
                      <h3>{item.title}</h3>
                      {item.place ? <p>{item.place}</p> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <CertificationsSection certifications={certifications} language={language} />

        <section id="contact" className="section section-white">
          <div className="container-coco contact-grid">
            <div>
              <p className="eyebrow">{copy.contact.eyebrow}</p>
              <h2>
                {copy.contact.headingFirst}
                <br />
                <em>{copy.contact.headingSecond}</em>
              </h2>
              <p className="section-intro">{copy.contact.intro}</p>
              <div className="contact-details">
                <div className="contact-detail">
                  <Mail strokeWidth={1.5} />
                  <div>
                    <strong>{copy.contact.emailLabel}</strong>
                    {profile?.email ? (
                      <a href={`mailto:${profile.email}`}>{profile.email}</a>
                    ) : (
                      <span>—</span>
                    )}
                  </div>
                </div>
                <div className="contact-detail">
                  <MessageCircle strokeWidth={1.5} />
                  <div>
                    <strong>{copy.contact.whatsappLabel}</strong>
                    {profile?.whatsapp ? (
                      <a
                        href={`https://wa.me/${getWhatsappNumber(profile.whatsapp)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {profile.whatsapp}
                      </a>
                    ) : (
                      <span>—</span>
                    )}
                  </div>
                </div>
              </div>
              <div className="social-row">
                <SocialLinks />
              </div>
            </div>
            <LocalizedContactForm />
          </div>
        </section>
      </main>
    </PortfolioLayout>
  );
}

function getWhatsappNumber(value: string) {
  const digits = value.replace(/\D/g, "");
  return digits.length === 9 ? `221${digits}` : digits;
}
