import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowUpRight, Info } from "lucide-react";
import { localizeProject, messages } from "@/lib/localization";
import { projects } from "@/lib/portfolio";
import { PortfolioLayout } from "@/components/portfolio/layout";
import { Button } from "@/components/ui/button";
import { InaStorePdfViewer } from "@/components/portfolio/ina-store-pdf-viewer";
import { ImageViewer } from "@/components/portfolio/image-viewer";
import { usePreferences } from "@/components/portfolio/preferences-context";

export const Route = createFileRoute("/projets/$slug")({
  loader: ({ params }) => {
    const project = projects.find((item) => item.slug === params.slug);
    if (!project) throw notFound();
    return project;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} | COCO` : "Projet indisponible | COCO" },
      {
        name: "description",
        content: loaderData?.description ?? "Ce projet n’est pas disponible.",
      },
      {
        property: "og:title",
        content: loaderData ? `${loaderData.title} | COCO` : "Projet indisponible | COCO",
      },
      {
        property: "og:description",
        content: loaderData?.description ?? "Ce projet n’est pas disponible.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(loaderData
        ? loaderData.image
          ? [
              { property: "og:image", content: loaderData.image },
              { name: "twitter:image", content: loaderData.image },
            ]
          : []
        : [{ name: "robots", content: "noindex" }]),
    ],
  }),
  component: ProjectDetail,
  notFoundComponent: ProjectNotFound,
});

function ProjectNotFound() {
  const { language } = usePreferences();
  const copy = messages[language].notFound;

  return (
    <PortfolioLayout>
      <main id="main" className="container-coco section">
        <h1>{copy.title}</h1>
        <p>{copy.description}</p>
        <Button asChild variant="outline">
          <Link to="/" hash="projets">
            <ArrowLeft />
            {copy.back}
          </Link>
        </Button>
      </main>
    </PortfolioLayout>
  );
}

function ProjectDetail() {
  const { language } = usePreferences();
  const copy = messages[language];
  const project = localizeProject(Route.useLoaderData(), language);

  return (
    <PortfolioLayout>
      <main id="main" className="container-coco case-study">
        <header className="detail-header">
          <Button asChild variant="link" className="px-0">
            <Link to="/" hash="projets">
              <ArrowLeft />
              {copy.projectDetail.allProjects}
            </Link>
          </Button>
          <p className="eyebrow mt-8">{project.category}</p>
          <h1>{project.title}</h1>
          <p className="section-intro">{project.description}</p>
          <div className="case-summary-grid">
            <div>
              <span className="fact-label">{copy.projectDetail.projectType}</span>
              <p>{project.projectType}</p>
            </div>
            <div>
              <span className="fact-label">{copy.projectDetail.context}</span>
              <p>{project.context}</p>
            </div>
          </div>
        </header>

        {project.gallery && project.gallery.length > 0 ? (
          <section
            className="project-gallery-section"
            aria-label={`${copy.projectDetail.gallery}: ${project.title}`}
          >
            <h2 className="project-gallery-heading">{copy.projectDetail.gallery}</h2>
            <div className="project-gallery-grid">
              {project.gallery.map((item) => (
                <figure className="project-gallery-item" key={item.src}>
                  <ImageViewer
                    src={item.src}
                    alt={item.alt}
                    label={item.label}
                    variant="gallery"
                    language={language}
                  />
                  <figcaption>{item.label}</figcaption>
                </figure>
              ))}
            </div>
            <p className="project-gallery-caption">{project.imageCaption}</p>
          </section>
        ) : project.slug === "ina-store" ? (
          <div className="case-gallery case-gallery-pdf">
            <InaStorePdfViewer variant="detail" language={language} />
            <p className="ina-pdf-caption">{project.imageCaption}</p>
          </div>
        ) : (
          project.image && (
            <figure className="case-gallery">
              <ImageViewer
                key={project.image}
                src={project.image}
                alt={project.imageAlt}
                label={project.title}
                variant="detail"
                language={language}
              />
              <figcaption>{project.imageCaption}</figcaption>
            </figure>
          )
        )}

        <div className="case-study-grid">
          <div className="case-study-main">
            <section className="case-section" aria-labelledby="case-presentation">
              <p className="eyebrow">{copy.projectDetail.presentationEyebrow}</p>
              <h2 id="case-presentation">{copy.projectDetail.presentation}</h2>
              <p>{project.presentation}</p>
            </section>

            <section className="case-section" aria-labelledby="case-problem">
              <p className="eyebrow">{copy.projectDetail.problemEyebrow}</p>
              <h2 id="case-problem">{copy.projectDetail.problem}</h2>
              <p>{project.problem}</p>
              <p className="case-audience">
                <strong>{copy.projectDetail.audienceLabel}</strong>
                {project.audience}
              </p>
            </section>

            <section className="case-section" aria-labelledby="case-objectives">
              <p className="eyebrow">{copy.projectDetail.objectivesEyebrow}</p>
              <h2 id="case-objectives">{copy.projectDetail.objectives}</h2>
              <ul className="case-list">
                {project.objectives.map((objective) => (
                  <li key={objective}>{objective}</li>
                ))}
              </ul>
            </section>

            <section className="case-section" aria-labelledby="case-audience">
              <p className="eyebrow">{copy.projectDetail.audienceEyebrow}</p>
              <h2 id="case-audience">{copy.projectDetail.audience}</h2>
              <p>{project.audience}</p>
            </section>

            <section className="case-section" aria-labelledby="case-concept">
              <p className="eyebrow">{copy.projectDetail.conceptEyebrow}</p>
              <h2 id="case-concept">{copy.projectDetail.concept}</h2>
              <p>{project.concept}</p>
            </section>

            <section className="case-section" aria-labelledby="case-process">
              <p className="eyebrow">{copy.projectDetail.processEyebrow}</p>
              <h2 id="case-process">{copy.projectDetail.process}</h2>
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
              <p className="eyebrow">{copy.projectDetail.roleEyebrow}</p>
              <h2 id="case-role">{copy.projectDetail.role}</h2>
              <p className="case-role-summary">{project.role}</p>
              <ul className="case-list">
                {project.responsibilities.map((responsibility) => (
                  <li key={responsibility}>{responsibility}</li>
                ))}
              </ul>
            </section>

            <section className="case-section" aria-labelledby="case-tools">
              <p className="eyebrow">{copy.projectDetail.toolsEyebrow}</p>
              <h2 id="case-tools">{copy.projectDetail.tools}</h2>
              <p className="case-tools-intro">{copy.projectDetail.toolDisclaimer}</p>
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
              <p className="eyebrow">{copy.projectDetail.outcomeEyebrow}</p>
              <h2 id="case-outcome">{copy.projectDetail.outcome}</h2>
              <p>{project.outcome}</p>
              <ul className="case-list">
                {project.deliverables.map((deliverable) => (
                  <li key={deliverable}>{deliverable}</li>
                ))}
              </ul>
            </section>

            <section className="case-section" aria-labelledby="case-skills">
              <p className="eyebrow">{copy.projectDetail.skillsEyebrow}</p>
              <h2 id="case-skills">{copy.projectDetail.skills}</h2>
              <ul className="case-tags">
                {project.skills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </section>
          </div>

          <aside className="case-study-sidebar" aria-label={copy.projectDetail.scope}>
            <section className="case-panel case-scope" aria-labelledby="case-scope">
              <p className="eyebrow">
                <Info className="size-4" /> {copy.projectDetail.scope}
              </p>
              <h2 id="case-scope">{copy.projectDetail.scopeTitle}</h2>
              <p>{project.scopeNote}</p>
            </section>
          </aside>
        </div>

        <div className="case-contact">
          <Button asChild className="mt-8">
            <Link to="/" hash="contact">
              {copy.projectDetail.contact} <ArrowUpRight />
            </Link>
          </Button>
        </div>
      </main>
    </PortfolioLayout>
  );
}
