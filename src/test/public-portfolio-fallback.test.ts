import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getPublicPortfolioContent: vi.fn(),
  getPublicPortfolioProjects: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/public-content.server", () => ({
  getPublicPortfolioContent: mocks.getPublicPortfolioContent,
}));
vi.mock("../../app/_lib/supabase/published-projects.server", () => ({
  getPublicPortfolioProjects: mocks.getPublicPortfolioProjects,
}));

import { legacyPortfolio } from "../../app/_lib/legacy-portfolio";
import { getPublicPortfolio } from "../../app/_lib/supabase/public-portfolio.server";

const emptyContent = {
  profile: null,
  skills: [],
  experiences: [],
  certifications: [],
  errors: { profile: false, skills: false, experiences: false, certifications: false },
};

describe("public portfolio fallback", () => {
  beforeEach(() => {
    mocks.getPublicPortfolioProjects.mockReset();
    mocks.getPublicPortfolioContent.mockReset();
  });

  it("keeps successfully empty published collections empty", async () => {
    mocks.getPublicPortfolioProjects.mockResolvedValue({ projects: [], error: false });
    mocks.getPublicPortfolioContent.mockResolvedValue(emptyContent);

    const portfolio = await getPublicPortfolio();

    expect(portfolio.projects).toEqual([]);
    expect(portfolio.profile).toBeNull();
    expect(portfolio.skills).toEqual([]);
    expect(portfolio.experiences).toEqual([]);
    expect(portfolio.certifications).toEqual([]);
  });

  it("never exposes legacy projects when Supabase loading failed", async () => {
    mocks.getPublicPortfolioProjects.mockResolvedValue({
      projects: legacyPortfolio.projects,
      error: true,
    });
    mocks.getPublicPortfolioContent.mockResolvedValue({
      ...emptyContent,
      errors: { profile: true, skills: true, experiences: true, certifications: true },
    });

    const portfolio = await getPublicPortfolio();

    expect(portfolio.projects).toEqual([]);
    expect(portfolio.projectError).toBe(true);
    expect(portfolio.profile).toEqual(legacyPortfolio.profile);
    expect(portfolio.skills).toEqual(legacyPortfolio.skills);
    expect(portfolio.experiences).toEqual(legacyPortfolio.experiences);
    expect(portfolio.certifications).toEqual([]);
  });
});
