"use client";

import { Info } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { projectFilters } from "@/lib/portfolio";
import type { PublicProject } from "../_lib/public-projects";
import { localizeProject, localizeProjectFilter, messages } from "../_lib/localization";
import { ProjectCard } from "./project-card";
import { usePreferences } from "./preferences-provider";

export function ProjectsSection({
  projects,
  error,
}: {
  projects: PublicProject[];
  error: boolean;
}) {
  const [filter, setFilter] = useState("Tous");
  const { language } = usePreferences();
  const copy = messages[language].projects;
  const additionalCategories = Array.from(
    new Set(projects.map((project) => project.category)),
  ).filter(
    (category) =>
      category !== "Tous" && !projectFilters.some((knownCategory) => knownCategory === category),
  );
  const filters = [...projectFilters, ...additionalCategories];
  const visibleProjects =
    filter === "Tous" ? projects : projects.filter((project) => project.category === filter);

  return (
    <section id="projets" className="section section-white">
      <div className="container-coco">
        <div className="section-head-row">
          <div>
            <p className="eyebrow">{copy.eyebrow}</p>
            <h2>
              {copy.headingFirst}
              <br />
              <em>{copy.headingSecond}</em>
            </h2>
            <p className="section-intro">{copy.intro}</p>
          </div>
          <p className="draft-note">
            <Info className="size-4 shrink-0" />
            {copy.note}
          </p>
        </div>
        <div className="filter-row" role="group" aria-label={copy.filterLabel}>
          {filters.map((category) => (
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
          {error ? <p role="alert">{messages[language].dataStatus.error}</p> : null}
          {!error && visibleProjects.length === 0 ? (
            <p role="status">{messages[language].dataStatus.empty}</p>
          ) : null}
          {visibleProjects.map((project) => (
            <ProjectCard project={localizeProject(project, language)} key={project.slug} />
          ))}
        </div>
      </div>
    </section>
  );
}
