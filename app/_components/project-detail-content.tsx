"use client";

import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import type { PublicProject } from "../_lib/public-projects";
import { localizeProject, messages } from "../_lib/localization";
import { LocalizedImageViewer, LocalizedInaStorePdfViewer } from "./localized-media-viewers";
import { usePreferences } from "./preferences-provider";

export function ProjectDetailContent({ sourceProject }: { sourceProject: PublicProject }) {
  const { language } = usePreferences();
  const project = localizeProject(sourceProject, language);
  const copy = messages[language].projectDetail;

  return (
    <main id="main" className="container-coco case-study">
      <header className="detail-header">
        <Button asChild variant="link" className="px-0">
          <Link href="/#projets">
            <ArrowLeft />
            {copy.allProjects}
          </Link>
        </Button>
        <p className="eyebrow mt-8">{project.category}</p>
        <h1>{project.title}</h1>
        <p className="section-intro">{project.description}</p>
        <div className="case-summary-grid">
          <div>
            <span className="fact-label">{copy.projectType}</span>
            <p>{project.projectType}</p>
          </div>
          <div>
            <span className="fact-label">{copy.context}</span>
            <p>{project.context}</p>
          </div>
        </div>
      </header>

      {project.gallery && project.gallery.length > 0 ? (
        <section className="project-gallery-section" aria-label={copy.gallery}>
          <h2 className="project-gallery-heading">{copy.gallery}</h2>
          <div className="project-gallery-grid">
            {project.gallery.map((item) => (
              <figure className="project-gallery-item" key={item.src}>
                <LocalizedImageViewer
                  src={item.src}
                  alt={item.alt}
                  label={item.label}
                  variant="gallery"
                />
                <figcaption>{item.label}</figcaption>
              </figure>
            ))}
          </div>
          <p className="project-gallery-caption">{project.imageCaption}</p>
        </section>
      ) : project.slug === "ina-store" ? (
        <div className="case-gallery case-gallery-pdf">
          <LocalizedInaStorePdfViewer variant="detail" />
          <p className="ina-pdf-caption">{project.imageCaption}</p>
        </div>
      ) : (
        <figure className="case-gallery">
          <LocalizedImageViewer
            src={project.image}
            alt={project.imageAlt}
            label={project.title}
            variant="detail"
          />
          <figcaption>{project.imageCaption}</figcaption>
        </figure>
      )}

      <div className="case-study-grid">
        <div className="case-study-main">
          <section className="case-section" aria-labelledby="case-presentation">
            <p className="eyebrow">{copy.presentationEyebrow}</p>
            <h2 id="case-presentation">{copy.presentation}</h2>
            <p>{project.presentation}</p>
          </section>

          <section className="case-section" aria-labelledby="case-problem">
            <p className="eyebrow">{copy.problemEyebrow}</p>
            <h2 id="case-problem">{copy.problem}</h2>
            <p>{project.problem}</p>
            <p className="case-audience">
              <strong>{copy.audienceLabel}</strong>
              {project.audience}
            </p>
          </section>

          <section className="case-section" aria-labelledby="case-objectives">
            <p className="eyebrow">{copy.objectivesEyebrow}</p>
            <h2 id="case-objectives">{copy.objectives}</h2>
            <ul className="case-list">
              {project.objectives.map((objective) => (
                <li key={objective}>{objective}</li>
              ))}
            </ul>
          </section>

          <section className="case-section" aria-labelledby="case-audience">
            <p className="eyebrow">{copy.audienceEyebrow}</p>
            <h2 id="case-audience">{copy.audience}</h2>
            <p>{project.audience}</p>
          </section>

          <section className="case-section" aria-labelledby="case-concept">
            <p className="eyebrow">{copy.conceptEyebrow}</p>
            <h2 id="case-concept">{copy.concept}</h2>
            <p>{project.concept}</p>
          </section>

          <section className="case-section" aria-labelledby="case-process">
            <p className="eyebrow">{copy.processEyebrow}</p>
            <h2 id="case-process">{copy.process}</h2>
            <ol className="case-steps">
              {project.process.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="case-section" aria-labelledby="case-role">
            <p className="eyebrow">{copy.roleEyebrow}</p>
            <h2 id="case-role">{copy.role}</h2>
            <p className="case-role-summary">{project.role}</p>
            <ul className="case-list">
              {project.responsibilities.map((responsibility) => (
                <li key={responsibility}>{responsibility}</li>
              ))}
            </ul>
          </section>

          <section className="case-section" aria-labelledby="case-tools">
            <p className="eyebrow">{copy.toolsEyebrow}</p>
            <h2 id="case-tools">{copy.tools}</h2>
            <p className="case-tools-intro">{copy.toolDisclaimer}</p>
            <div className="case-tool-list case-tool-grid">
              {project.tools.map((tool) => (
                <div className="case-tool" key={`${tool.category}-${tool.name}`}>
                  <span className="fact-label">{tool.category}</span>
                  <span className="case-tool-name">{tool.name}</span>
                  <p>{tool.usage}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="case-section" aria-labelledby="case-outcome">
            <p className="eyebrow">{copy.outcomeEyebrow}</p>
            <h2 id="case-outcome">{copy.outcome}</h2>
            <p>{project.outcome}</p>
            <ul className="case-list">
              {project.deliverables.map((deliverable) => (
                <li key={deliverable}>{deliverable}</li>
              ))}
            </ul>
          </section>

          <section className="case-section" aria-labelledby="case-skills">
            <p className="eyebrow">{copy.skillsEyebrow}</p>
            <h2 id="case-skills">{copy.skills}</h2>
            <ul className="case-tags">
              {project.skills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>
          </section>
        </div>

        <aside
          className="case-study-sidebar"
          aria-label={language === "en" ? "Case study scope" : "Périmètre de l’étude de cas"}
        >
          <section className="case-panel case-scope" aria-labelledby="case-scope">
            <p className="eyebrow">
              <Info className="size-4" /> {copy.scope}
            </p>
            <h2 id="case-scope">{copy.scopeTitle}</h2>
            <p>{project.scopeNote}</p>
          </section>
        </aside>
      </div>

      <div className="case-contact">
        <Button asChild className="mt-8">
          <Link href="/#contact">
            {copy.contact} <ArrowUpRight />
          </Link>
        </Button>
      </div>
    </main>
  );
}
