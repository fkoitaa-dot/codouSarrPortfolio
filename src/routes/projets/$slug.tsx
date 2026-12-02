import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ArrowLeft, ArrowUpRight, Info } from 'lucide-react';
import { projects } from '@/lib/portfolio';
import { PortfolioLayout } from '@/components/portfolio/layout';
import { Button } from '@/components/ui/button';
import { InaStorePdfViewer } from '@/components/portfolio/ina-store-pdf-viewer';
import { ImageViewer } from '@/components/portfolio/image-viewer';

export const Route = createFileRoute('/projets/$slug')({
  loader: ({ params }) => {
    const project = projects.find(item => item.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({ meta: [
    { title: loaderData ? `${loaderData.title} | COCO` : 'Projet indisponible | COCO' },
    { name: 'description', content: loaderData?.description ?? 'Ce projet n’est pas disponible.' },
    { property: 'og:title', content: loaderData ? `${loaderData.title} | COCO` : 'Projet indisponible | COCO' },
    { property: 'og:description', content: loaderData?.description ?? 'Ce projet n’est pas disponible.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
    ...(loaderData ? (loaderData.image ? [{ property: 'og:image', content: loaderData.image }, { name: 'twitter:image', content: loaderData.image }] : []) : [{ name: 'robots', content: 'noindex' }]),
  ] }),
  component: ProjectDetail,
  notFoundComponent: () => <PortfolioLayout><main id="main" className="container-coco section"><h1>Projet indisponible</h1><p>Ce projet n’existe pas ou n’est plus disponible.</p><Button asChild variant="outline"><Link to="/" hash="projets"><ArrowLeft />Retour aux projets</Link></Button></main></PortfolioLayout>,
});
function ProjectDetail() {
  const project = Route.useLoaderData();
  return (
    <PortfolioLayout>
      <main id="main" className="container-coco case-study">
        <header className="detail-header">
          <Button asChild variant="link" className="px-0">
            <Link to="/" hash="projets"><ArrowLeft />Tous les projets</Link>
          </Button>
          <p className="eyebrow mt-8">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="section-intro">{project.description}</p>
          <div className="case-summary-grid">
            <div>
              <span className="fact-label">Nature du projet</span>
              <p>{project.projectType}</p>
            </div>
            <div>
              <span className="fact-label">Contexte</span>
              <p>{project.context}</p>
            </div>
          </div>
        </header>

        {project.gallery && project.gallery.length > 0 ? (
          <section className="project-gallery-section" aria-label={`Galerie du projet ${project.title}`}>
            <h2 className="project-gallery-heading">Galerie du projet</h2>
            <div className="project-gallery-grid">
              {project.gallery.map((item) => (
                <figure className="project-gallery-item" key={item.src}>
                  <ImageViewer src={item.src} alt={item.alt} label={item.label} variant="gallery" />
                  <figcaption>{item.label}</figcaption>
                </figure>
              ))}
            </div>
            <p className="project-gallery-caption">{project.imageCaption}</p>
          </section>
        ) : project.slug === 'ina-store' ? (
          <div className="case-gallery case-gallery-pdf">
            <InaStorePdfViewer variant="detail" />
            <p className="ina-pdf-caption">{project.imageCaption}</p>
          </div>
        ) : project.image && (
          <figure className="case-gallery">
            <ImageViewer key={project.image} src={project.image} alt={project.imageAlt} label={project.title} variant="detail" />
            <figcaption>{project.imageCaption}</figcaption>
          </figure>
        )}

        <div className="case-study-grid">
          <div className="case-study-main">
            <section className="case-section" aria-labelledby="case-presentation">
              <p className="eyebrow">01 — Présentation</p>
              <h2 id="case-presentation">Le projet</h2>
              <p>{project.presentation}</p>
            </section>

            <section className="case-section" aria-labelledby="case-problem">
              <p className="eyebrow">02 — Enjeu</p>
              <h2 id="case-problem">Contexte et problématique</h2>
              <p>{project.problem}</p>
              <p className="case-audience"><strong>Public concerné</strong>{project.audience}</p>
            </section>

            <section className="case-section" aria-labelledby="case-objectives">
              <p className="eyebrow">03 — Intention</p>
              <h2 id="case-objectives">Objectifs</h2>
              <ul className="case-list">{project.objectives.map(objective => <li key={objective}>{objective}</li>)}</ul>
            </section>

            <section className="case-section" aria-labelledby="case-audience">
              <p className="eyebrow">04 — Public</p>
              <h2 id="case-audience">Public cible</h2>
              <p>{project.audience}</p>
            </section>

            <section className="case-section" aria-labelledby="case-concept">
              <p className="eyebrow">05 — Intention créative</p>
              <h2 id="case-concept">Concept et démarche créative</h2>
              <p>{project.concept}</p>
            </section>

            <section className="case-section" aria-labelledby="case-process">
              <p className="eyebrow">06 — Méthode</p>
              <h2 id="case-process">Démarche et étapes</h2>
              <ol className="case-steps">
                {project.process.map(step => (
                  <li key={step.title}>
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </li>
                ))}
              </ol>
            </section>

            <section className="case-section" aria-labelledby="case-role">
              <p className="eyebrow">07 — Contribution</p>
              <h2 id="case-role">Missions et compétences mobilisées</h2>
              <p className="case-role-summary">{project.role}</p>
              <ul className="case-list">{project.responsibilities.map(responsibility => <li key={responsibility}>{responsibility}</li>)}</ul>
            </section>

            <section className="case-section" aria-labelledby="case-tools">
              <p className="eyebrow">08 — Ressources</p>
              <h2 id="case-tools">Outils, logiciels et technologies adaptés</h2>
              <p className="case-tools-intro">Ces références correspondent aux besoins du projet. Leur mention indique des outils adaptés, et non une preuve qu’ils ont été utilisés pour produire les livrables présentés.</p>
              <div className="case-tool-list case-tool-grid">
                {project.tools.map(tool => (
                  <div className="case-tool" key={`${tool.category}-${tool.name}`}>
                    <span className="fact-label">{tool.category}</span>
                    <span className="case-tool-name">{tool.name}</span>
                    <p>{tool.usage}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="case-section" aria-labelledby="case-outcome">
              <p className="eyebrow">09 — Livrables</p>
              <h2 id="case-outcome">Résultat et livrables</h2>
              <p>{project.outcome}</p>
              <ul className="case-list">{project.deliverables.map(deliverable => <li key={deliverable}>{deliverable}</li>)}</ul>
            </section>

            <section className="case-section" aria-labelledby="case-skills">
              <p className="eyebrow">10 — Savoir-faire</p>
              <h2 id="case-skills">Compétences démontrées</h2>
              <ul className="case-tags">{project.skills.map(skill => <li key={skill}>{skill}</li>)}</ul>
            </section>
          </div>

          <aside className="case-study-sidebar" aria-label="Périmètre de l’étude de cas">
            <section className="case-panel case-scope" aria-labelledby="case-scope">
              <p className="eyebrow"><Info className="size-4" /> Périmètre</p>
              <h2 id="case-scope">Ce que présente cette fiche</h2>
              <p>{project.scopeNote}</p>
            </section>
          </aside>
        </div>

        <div className="case-contact">
          <Button asChild className="mt-8">
            <Link to="/" hash="contact">Parlons de votre projet <ArrowUpRight /></Link>
          </Button>
        </div>
      </main>
    </PortfolioLayout>
  );
}
