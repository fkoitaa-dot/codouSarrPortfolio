import { projects as portfolioProjects } from "../../../src/lib/portfolio";

export const projectImportCandidates = portfolioProjects.map((project, sortOrder) => ({
  title: project.title,
  slug: project.slug,
  category: project.category,
  short_description: project.description,
  description: project.presentation,
  context: project.context,
  target_audience: project.audience,
  cover_image: project.image,
  gallery: project.gallery?.map((image) => image.src) ?? [],
  source_details: project,
  published: false,
  sort_order: sortOrder,
}));
