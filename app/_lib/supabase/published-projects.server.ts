// eslint-disable-next-line no-restricted-imports -- Next.js keeps this loader server-only.
import "server-only";

import {
  mapPublishedProjects,
  publishedProjectRowsSchema,
  type PublicProject,
} from "../public-projects";
import { createSupabaseServerClient } from "./server.server";

export type PublicProjectsResult = {
  projects: PublicProject[];
  error: boolean;
};

export async function getPublicPortfolioProjects(): Promise<PublicProjectsResult> {
  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select(
        "slug, title, category, short_description, description, context, target_audience, cover_image, gallery, source_details, sort_order",
      )
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Unable to load published projects from Supabase.", error);
      return { projects: [], error: true };
    }

    const parsedRows = publishedProjectRowsSchema.safeParse(data);
    if (!parsedRows.success) {
      console.error(
        "Supabase returned unexpected published project data.",
        parsedRows.error.issues,
      );
      return { projects: [], error: true };
    }

    return { projects: mapPublishedProjects(parsedRows.data), error: false };
  } catch (error) {
    console.error("Unexpected error loading published projects.", error);
    return { projects: [], error: true };
  }
}
