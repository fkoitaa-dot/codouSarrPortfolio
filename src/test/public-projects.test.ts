import { describe, expect, it } from "vitest";

import { mapPublishedProjects, syncProjectSourceDetails } from "../../app/_lib/public-projects";
import { localizeProject } from "../../app/_lib/localization";
import { projects } from "../lib/portfolio";

describe("Supabase-backed public projects", () => {
  it("does not add local projects when Supabase has no published rows", () => {
    expect(mapPublishedProjects([])).toEqual([]);
  });

  it("keeps database edits while preserving existing translations for unchanged fields", () => {
    const source = projects[0];
    if (!source) throw new Error("Expected a source portfolio project.");

    const [published] = mapPublishedProjects([
      {
        slug: source.slug,
        title: source.title,
        category: source.category,
        short_description: source.description,
        description: source.presentation,
        context: source.context,
        target_audience: source.audience,
        cover_image: source.image,
        gallery: source.gallery?.map(({ src }) => src) ?? [],
        source_details: source,
        sort_order: 0,
      },
    ]);

    if (!published) throw new Error("Expected a published project row.");
    const edited = { ...published, description: "Présentation modifiée depuis Supabase." };
    const english = localizeProject(edited, "en");

    expect(english.title).toBe("JANT JOJ, a tourism, culture and solidarity app");
    expect(english.description).toBe("Présentation modifiée depuis Supabase.");
  });

  it("uses explicit English project fields stored with the existing source details", () => {
    const source = projects[0];
    if (!source) throw new Error("Expected a source portfolio project.");

    const [published] = mapPublishedProjects([
      {
        slug: source.slug,
        title: source.title,
        category: source.category,
        short_description: source.description,
        description: source.presentation,
        context: source.context,
        target_audience: source.audience,
        cover_image: source.image,
        gallery: source.gallery?.map(({ src }) => src) ?? [],
        source_details: {
          ...source,
          translations: {
            en: {
              title: "English title saved by admin",
              short_description: "English card copy saved by admin",
              description: "English detail copy saved by admin",
            },
          },
        },
        sort_order: 0,
      },
    ]);

    if (!published) throw new Error("Expected a published project row.");
    const english = localizeProject(published, "en");

    expect(english.title).toBe("English title saved by admin");
    expect(english.description).toBe("English card copy saved by admin");
    expect(english.presentation).toBe("English detail copy saved by admin");
  });

  it("syncs edited and cleared fields without dropping the other project details", () => {
    const source = projects[0];
    if (!source) throw new Error("Expected a source portfolio project.");

    const sourceDetails = syncProjectSourceDetails(source, {
      slug: source.slug,
      title: source.title,
      category: null,
      short_description: null,
      description: "Présentation modifiée.",
      context: source.context,
      target_audience: source.audience,
      cover_image: source.image,
    });

    if (!sourceDetails) throw new Error("Expected project details to remain an object.");
    expect(sourceDetails).toMatchObject({
      role: source.role,
      category: "",
      description: "",
      presentation: "Présentation modifiée.",
    });

    const [published] = mapPublishedProjects([
      {
        slug: source.slug,
        title: source.title,
        category: null,
        short_description: null,
        description: "Présentation modifiée.",
        context: source.context,
        target_audience: source.audience,
        cover_image: source.image,
        gallery: source.gallery?.map(({ src }) => src) ?? [],
        source_details: sourceDetails,
        sort_order: 0,
      },
    ]);

    expect(published?.category).toBe("");
    expect(published?.description).toBe("");
    expect(published?.presentation).toBe("Présentation modifiée.");
  });

  it("preserves bilingual project content when syncing editable source fields", () => {
    const source = projects[0];
    if (!source) throw new Error("Expected a source portfolio project.");

    const sourceDetails = syncProjectSourceDetails(
      source,
      {
        slug: source.slug,
        title: source.title,
        category: source.category,
        short_description: source.description,
        description: source.presentation,
        context: source.context,
        target_audience: source.audience,
        cover_image: source.image,
      },
      {
        title: "English title",
        short_description: "English short description",
        description: "English long description",
      },
    );

    expect(sourceDetails?.["translations"]).toMatchObject({
      en: {
        title: "English title",
        short_description: "English short description",
        description: "English long description",
      },
    });
  });
});
