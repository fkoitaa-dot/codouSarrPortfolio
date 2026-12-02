// eslint-disable-next-line no-restricted-imports -- Next.js keeps this loader server-only.
import "server-only";

import { legacyPortfolio } from "../legacy-portfolio";
import { getPublicPortfolioContent } from "./public-content.server";
import { getPublicPortfolioProjects } from "./published-projects.server";

export async function getPublicPortfolio() {
  const [projectResult, content] = await Promise.all([
    getPublicPortfolioProjects(),
    getPublicPortfolioContent(),
  ]);
  return {
    projects: projectResult.error ? [] : projectResult.projects,
    projectError: projectResult.error,
    profile: content.errors.profile ? legacyPortfolio.profile : content.profile,
    skills: content.errors.skills ? legacyPortfolio.skills : content.skills,
    experiences: content.errors.experiences ? legacyPortfolio.experiences : content.experiences,
    certifications: content.certifications,
    contentErrors: content.errors,
  };
}
