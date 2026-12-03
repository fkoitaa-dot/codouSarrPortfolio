import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  BriefcaseBusiness,
  Clapperboard,
  Code2,
  GraduationCap,
  Info,
  Mail,
  Megaphone,
  MessageCircle,
  MousePointer2,
  Palette,
  PanelsTopLeft,
  Sparkles,
  Workflow,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ContactForm } from "@/components/portfolio/contact-form";
import { PortfolioLayout, CvButton, SocialLinks } from "@/components/portfolio/layout";
import { ProjectCard } from "@/components/portfolio/project-card";
import { usePreferences } from "@/components/portfolio/preferences-context";
import {
  localizeProjectFilter,
  localizeSkill,
  localizeTimeline,
  messages,
  type Language,
} from "@/lib/localization";
import {
  filterProjects,
  portraitUrl,
  projectFilters,
  skills,
  timeline,
  type ProjectCategory,
} from "@/lib/portfolio";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "COCO — Codou Sarr, Référente digitale polyvalente" },
      {
        name: "description",
        content:
          "Découvrez COCO, le portfolio de Codou Sarr : communication digitale, design graphique, audiovisuel, UI/UX et innovation numérique.",
      },
      { property: "og:title", content: "COCO — Codou Sarr, Référente digitale polyvalente" },
      {
        property: "og:description",
        content:
          "Communication digitale, design, audiovisuel et innovation numérique. Découvrez mes domaines de compétences et parlons de votre projet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const skillIcons = {
  communication: Megaphone,
  design: Palette,
  video: Clapperboard,
  ui: PanelsTopLeft,
  ux: MousePointer2,
  project: Workflow,
  code: Code2,
};

function Portrait({ about = false, language }: { about?: boolean; language: Language }) {
  return (
    <div className={`portrait-placeholder portrait-photo ${about ? "about-photo" : ""}`}>
      <img
        src={portraitUrl}
        alt={
          language === "en"
            ? "Professional portrait of Codou Sarr"
            : "Portrait professionnel de Codou Sarr, souriante, bras croisés"
        }
        width="1536"
        height="1920"
        {...(about ? { loading: "lazy" as const } : { fetchPriority: "high" as const })}
      />
    </div>
  );
}

function Index() {
  const [filter, setFilter] = useState<ProjectCategory>("Tous");
  const { language } = usePreferences();
  const copy = messages[language];
  const localizedSkills = skills.map((skill) => localizeSkill(skill, language));
  const localizedTimeline = timeline.map((item) => localizeTimeline(item, language));
  const visibleProjects = filterProjects(filter);

  return (
    <PortfolioLayout>
      <main id="main">
        <section id="accueil" className="hero">
          <div className="container-coco">
            <div className="hero-grid">
              <div>
                <p className="eyebrow portfolio-eyebrow">{copy.hero.eyebrow}</p>
                <h1>
                  Codou Sarr<span className="text-primary">.</span>
                </h1>
                <p className="hero-title">{copy.hero.title}</p>
                <p className="hero-copy">{copy.hero.copy}</p>
                <div className="hero-actions">
                  <Button asChild>
                    <Link to="/" hash="projets">
                      {copy.hero.projects} <ArrowUpRight />
                    </Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link to="/" hash="contact">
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
                <Portrait language={language} />
                <div className="portrait-caption">
                  <span>Codou Sarr</span>
                  <span>{copy.hero.caption}</span>
                </div>
              </div>
            </div>
            <div className="hero-bottom">
              <p>{copy.hero.expertise.join(" · ")}</p>
              <Link to="/" hash="a-propos" className="scroll-link">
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
            <Portrait about language={language} />
            <div className="about-copy">
              <p className="eyebrow">{copy.about.eyebrow}</p>
              <h2>
                {copy.about.headingFirst}
                <br />
                <em>{copy.about.headingSecond}</em>
              </h2>
              {copy.about.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
              <div className="about-facts">
                <div>
                  <span className="fact-label">{copy.about.profileLabel}</span>
                  <span className="fact-value">{copy.about.profileValue}</span>
                </div>
                <div>
                  <span className="fact-label">{copy.about.educationLabel}</span>
                  <span className="fact-value">{copy.about.educationValue}</span>
                </div>
              </div>
              <div className="mt-8">
                <CvButton />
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
              {localizedSkills.map((skill) => {
                const Icon = skillIcons[skill.icon];
                return (
                  <article className="skill" key={skill.title}>
                    <div className="skill-icon">
                      <Icon strokeWidth={1.5} className="size-6" />
                    </div>
                    <div>
                      <h3>{skill.title}</h3>
                      <p>{skill.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section id="projets" className="section section-white">
          <div className="container-coco">
            <div className="section-head-row">
              <div>
                <p className="eyebrow">{copy.projects.eyebrow}</p>
                <h2>
                  {copy.projects.headingFirst}
                  <br />
                  <em>{copy.projects.headingSecond}</em>
                </h2>
                <p className="section-intro">{copy.projects.intro}</p>
              </div>
              <p className="draft-note">
                <Info className="size-4 shrink-0" />
                {copy.projects.note}
              </p>
            </div>
            <div className="filter-row" role="group" aria-label={copy.projects.filterLabel}>
              {projectFilters.map((category) => (
                <Button
                  key={category}
                  variant={filter === category ? "default" : "ghost"}
                  className="filter-button"
                  onClick={() => setFilter(category)}
                  aria-pressed={filter === category}
                >
                  {localizeProjectFilter(category, language)}
                </Button>
              ))}
            </div>
            <div className="projects-grid">
              {visibleProjects.map((project) => (
                <ProjectCard project={project} key={project.slug} />
              ))}
            </div>
          </div>
        </section>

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
              {localizedTimeline.map((item) => {
                const Icon = item.kind === "formation" ? GraduationCap : BriefcaseBusiness;
                return (
                  <article key={item.title} className="timeline-item">
                    <div className="timeline-icon">
                      <Icon className="size-5" strokeWidth={1.5} />
                    </div>
                    <div className="timeline-content">
                      <span className="fact-label">
                        {item.period} ·{" "}
                        {item.kind === "formation"
                          ? copy.journey.education
                          : copy.journey.experience}
                      </span>
                      <h3>{item.title}</h3>
                      <p>{item.place}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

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
                    <a href="mailto:Scodou840@gmail.com">Scodou840@gmail.com</a>
                  </div>
                </div>
                <div className="contact-detail">
                  <MessageCircle strokeWidth={1.5} />
                  <div>
                    <strong>{copy.contact.whatsappLabel}</strong>
                    <a href="https://wa.me/221777582846" target="_blank" rel="noopener noreferrer">
                      77 758 28 46
                    </a>
                  </div>
                </div>
              </div>
              <div className="social-row">
                <SocialLinks />
              </div>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>
    </PortfolioLayout>
  );
}
