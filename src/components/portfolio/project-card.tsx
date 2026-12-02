import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import type { PortfolioProject } from '@/lib/portfolio';
import { InaStorePdfViewer } from '@/components/portfolio/ina-store-pdf-viewer';
import { ImageViewer } from '@/components/portfolio/image-viewer';

export function ProjectCard({ project }: { project: PortfolioProject }) {
  const isInaStore = project.slug === 'ina-store';

  return (
    <article className="project-card">
      <div className={`project-cover${isInaStore ? ' project-cover-pdf' : ''}`}>
        {isInaStore ? (
          <InaStorePdfViewer variant="card" />
        ) : (
          <ImageViewer src={project.image} alt={project.imageAlt} label={project.title} variant="card" />
        )}
        <span className="demo-badge">{project.provisional ? 'Visuel d’illustration' : project.imageLabel}</span>
      </div>
      <div className="project-body">
        <p className="project-category">{project.category}</p>
        <h3>{project.title}</h3>
        <p className="project-description">{project.description}</p>
        <p className="project-meta">{project.context}</p>
        <Link to="/projets/$slug" params={{ slug: project.slug }} className="project-link">
          Voir le projet <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}
