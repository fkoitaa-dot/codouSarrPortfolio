import { AdminShell } from "../components/admin-shell";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import { localizeProject } from "../../_lib/localization";
import { mapPublishedProjects, publishedProjectRowsSchema } from "../../_lib/public-projects";
import styles from "../admin.module.css";
import { ProjectManager } from "./project-manager";

export default async function AdminProjectsPage() {
  const supabase = await requireAdmin();
  const { data: projects, error } = await supabase
    .from("projects")
    .select(
      "id, title, slug, category, short_description, description, context, target_audience, cover_image, gallery, source_details, published, sort_order",
    )
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load projects for the admin page.", error);
  }

  const projectRows = projects ?? [];
  const parsedRows = publishedProjectRowsSchema.safeParse(projectRows);
  if (!parsedRows.success && projectRows.length > 0) {
    console.error(
      "Unable to load saved project translations for the admin page.",
      parsedRows.error,
    );
  }
  const englishBySlug = new Map(
    parsedRows.success
      ? mapPublishedProjects(parsedRows.data).map((project) => {
          const localized = localizeProject(project, "en");
          const explicit = project.translations?.en;
          return [
            project.slug,
            {
              title: explicit?.title ?? (localized.title === project.title ? "" : localized.title),
              category:
                explicit?.category ??
                (localized.category === project.category ? "" : localized.category),
              short_description:
                explicit?.short_description ??
                (localized.description === project.description ? "" : localized.description),
              description:
                explicit?.description ??
                (localized.presentation === project.presentation ? "" : localized.presentation),
              context:
                explicit?.context ??
                (localized.context === project.context ? "" : localized.context),
              target_audience:
                explicit?.target_audience ??
                (localized.audience === project.audience ? "" : localized.audience),
            },
          ] as const;
        })
      : [],
  );
  const projectsWithEnglish = projectRows.map((project) => ({
    ...project,
    english: englishBySlug.get(project.slug) ?? {
      title: "",
      category: "",
      short_description: "",
      description: "",
      context: "",
      target_audience: "",
    },
  }));

  return (
    <AdminShell
      activeSection="projects"
      title="Projets"
      description="Consultez et gérez les projets enregistrés dans Supabase."
    >
      {error ? (
        <p className={styles["notice"]} role="alert">
          Les projets n’ont pas pu être chargés. Code Supabase : {error.code}. Réessayez plus tard.
        </p>
      ) : (
        <ProjectManager projects={projectsWithEnglish} />
      )}
    </AdminShell>
  );
}
