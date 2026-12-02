"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import type { LocalizedProject } from "../_lib/localization";
import { messages } from "../_lib/localization";
import { usePreferences } from "./preferences-provider";
import { LocalizedImageViewer, LocalizedInaStorePdfViewer } from "./localized-media-viewers";

export function ProjectCard({ project }: { project: LocalizedProject }) {
  const isInaStore = project.slug === "ina-store";
  const { language } = usePreferences();
  const copy = messages[language].projects;

  return (
    <article className="project-card">
      <div className={`project-cover${isInaStore ? " project-cover-pdf" : ""}`}>
        {isInaStore ? (
          <LocalizedInaStorePdfViewer variant="card" />
        ) : (
          <LocalizedImageViewer
            src={project.image}
            alt={project.imageAlt}
            label={project.title}
            variant="card"
          />
        )}
        <span className="demo-badge">
          {project.provisional ? copy.illustration : project.imageLabel}
        </span>
      </div>
      <div className="project-body">
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p className="project-description">{project.description}</p>
        <p className="project-meta">{project.context}</p>
        <Link href={`/projets/${project.slug}`} className="project-link">
          {copy.viewProject} <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
