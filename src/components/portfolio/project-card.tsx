import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { messages, localizeProject } from "@/lib/localization";
import type { PortfolioProject } from "@/lib/portfolio";
import { usePreferences } from "./preferences-context";
import { InaStorePdfViewer } from "@/components/portfolio/ina-store-pdf-viewer";
import { ImageViewer } from "@/components/portfolio/image-viewer";

export function ProjectCard({ project }: { project: PortfolioProject }) {
  const isInaStore = project.slug === "ina-store";
  const { language } = usePreferences();
  const copy = messages[language];
  const localizedProject = localizeProject(project, language);

  return (
    <article className="project-card">
      <div className={`project-cover${isInaStore ? " project-cover-pdf" : ""}`}>
        {isInaStore ? (
          <InaStorePdfViewer variant="card" language={language} />
        ) : (
          <ImageViewer
            src={localizedProject.image}
            alt={localizedProject.imageAlt}
            label={localizedProject.title}
            variant="card"
            language={language}
          />
        )}
        <span className="demo-badge">
          {project.provisional ? copy.projects.illustration : localizedProject.imageLabel}
        </span>
      </div>
      <div className="project-body">
        <p className="project-category">{localizedProject.category}</p>
        <h3>{localizedProject.title}</h3>
        <p className="project-description">{localizedProject.description}</p>
        <p className="project-meta">{localizedProject.context}</p>
        <Link to="/projets/$slug" params={{ slug: project.slug }} className="project-link">
          {copy.projects.viewProject} <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
