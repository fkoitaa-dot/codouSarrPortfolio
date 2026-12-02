import { stat } from "node:fs/promises";
import { isAbsolute, relative, resolve, sep } from "node:path";

import { cvUrl, logoUrl, portraitUrl, projects as localProjects } from "@/lib/portfolio";

import { AdminShell } from "../components/admin-shell";
import styles from "../admin.module.css";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import { MaintenanceToggle } from "./maintenance-toggle";

type CountState = { published: number | null; draft: number | null; error: boolean };
type AssetCheck = { path: string; status: "available" | "missing" | "external" };

function getLocalPath(reference: string, publicRoot: string) {
  if (!reference.startsWith("/") || reference.startsWith("//")) return null;

  let pathname: string;
  try {
    pathname = decodeURIComponent(new URL(reference, "http://coco.local").pathname);
  } catch {
    return null;
  }

  const resolvedPath = resolve(publicRoot, `.${pathname}`);
  const relativePath = relative(publicRoot, resolvedPath);
  if (relativePath.startsWith(`..${sep}`) || relativePath === ".." || isAbsolute(relativePath)) {
    return null;
  }
  return resolvedPath;
}

async function checkAssets(references: string[]): Promise<AssetCheck[]> {
  const publicRoot = resolve(process.cwd(), "public");
  const uniqueReferences = [...new Set(references.filter(Boolean))];

  return Promise.all(
    uniqueReferences.map(async (reference) => {
      const localPath = getLocalPath(reference, publicRoot);
      if (!localPath) {
        return {
          path: reference,
          status: reference.startsWith("https://") ? "external" : "missing",
        };
      }

      try {
        const file = await stat(localPath);
        return { path: reference, status: file.isFile() ? "available" : "missing" };
      } catch {
        return { path: reference, status: "missing" };
      }
    }),
  );
}

function resultCount(count: number | null) {
  return count === null ? "—" : count.toLocaleString("fr-FR");
}

export default async function AdminMaintenancePage() {
  const supabase = await requireAdmin();
  const [
    connection,
    settings,
    publishedProjects,
    draftProjects,
    publishedSkills,
    draftSkills,
    publishedExperiences,
    draftExperiences,
    publishedEducation,
    draftEducation,
    projects,
    profile,
  ] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase
      .from("site_settings")
      .select("maintenance_enabled")
      .eq("singleton", true)
      .maybeSingle(),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("published", false),
    supabase.from("skills").select("id", { count: "exact", head: true }).eq("published", true),
    supabase.from("skills").select("id", { count: "exact", head: true }).eq("published", false),
    supabase
      .from("experiences")
      .select("id", { count: "exact", head: true })
      .eq("kind", "experience")
      .eq("published", true),
    supabase
      .from("experiences")
      .select("id", { count: "exact", head: true })
      .eq("kind", "experience")
      .eq("published", false),
    supabase
      .from("experiences")
      .select("id", { count: "exact", head: true })
      .eq("kind", "formation")
      .eq("published", true),
    supabase
      .from("experiences")
      .select("id", { count: "exact", head: true })
      .eq("kind", "formation")
      .eq("published", false),
    supabase.from("projects").select("cover_image, gallery"),
    supabase.from("profile").select("avatar_url").eq("is_primary", true).maybeSingle(),
  ]);

  const countResults = [
    publishedProjects,
    draftProjects,
    publishedSkills,
    draftSkills,
    publishedExperiences,
    draftExperiences,
    publishedEducation,
    draftEducation,
  ];
  countResults.forEach((result) => {
    if (result.error) console.error("Unable to load a maintenance content count.", result.error);
  });
  if (connection.error) console.error("Unable to check Supabase connectivity.", connection.error);
  if (settings.error) console.error("Unable to load maintenance state.", settings.error);
  if (projects.error) console.error("Unable to load project media references.", projects.error);
  if (profile.error) console.error("Unable to load the profile media reference.", profile.error);

  const counts: {
    label: string;
    published: CountState["published"];
    draft: CountState["draft"];
    error: boolean;
  }[] = [
    {
      label: "Projets",
      published: publishedProjects.count,
      draft: draftProjects.count,
      error: Boolean(publishedProjects.error || draftProjects.error),
    },
    {
      label: "Compétences",
      published: publishedSkills.count,
      draft: draftSkills.count,
      error: Boolean(publishedSkills.error || draftSkills.error),
    },
    {
      label: "Expériences",
      published: publishedExperiences.count,
      draft: draftExperiences.count,
      error: Boolean(publishedExperiences.error || draftExperiences.error),
    },
    {
      label: "Formations",
      published: publishedEducation.count,
      draft: draftEducation.count,
      error: Boolean(publishedEducation.error || draftEducation.error),
    },
  ];

  const localProjectReferences = localProjects.flatMap((project) => [
    project.image,
    ...(project.gallery ?? []).map(({ src }) => src),
  ]);
  const databaseReferences = [
    ...(projects.data ?? []).flatMap((project) => [
      project.cover_image,
      ...(project.gallery ?? []),
    ]),
    profile.data?.avatar_url ?? null,
  ].filter((reference): reference is string => typeof reference === "string");
  const assets = await checkAssets([
    logoUrl,
    portraitUrl,
    cvUrl ?? "",
    ...localProjectReferences,
    ...databaseReferences,
  ]);
  const missingAssets = assets.filter(({ status }) => status === "missing");
  const externalAssets = assets.filter(({ status }) => status === "external");
  const supabaseUrl = process.env["NEXT_PUBLIC_SUPABASE_URL"];
  const projectReference = supabaseUrl ? new URL(supabaseUrl).hostname.split(".")[0] : null;
  const dashboardUrl = projectReference
    ? `https://supabase.com/dashboard/project/${projectReference}`
    : null;

  return (
    <AdminShell
      activeSection="maintenance"
      title="Maintenance"
      description="Contrôlez l’accès au site et vérifiez les données et ressources disponibles."
    >
      {settings.error ? (
        <p className={styles["notice"]} role="alert">
          Le statut de maintenance est indisponible. Vérifiez que site_settings existe et que les
          règles RLS autorisent le compte administrateur.
        </p>
      ) : null}
      {settings.data ? (
        <MaintenanceToggle initialEnabled={settings.data.maintenance_enabled} />
      ) : null}
      {!settings.error && !settings.data ? (
        <p className={styles["notice"]} role="status">
          La configuration principale est absente. Enregistrez d’abord les paramètres du site.
        </p>
      ) : null}

      <h2 className={styles["subsectionHeading"]}>État des services</h2>
      <div className={styles["definitionGrid"]}>
        <article className={styles["definitionCard"]}>
          <span className={styles["definitionLabel"]}>Connexion Supabase</span>
          <strong className={styles["definitionValue"]}>
            {connection.error ? "Indisponible" : "Connecté"}
          </strong>
          {connection.error ? (
            <p className={styles["formHelp"]}>La requête de vérification a échoué.</p>
          ) : null}
        </article>
        <article className={styles["definitionCard"]}>
          <span className={styles["definitionLabel"]}>Fichiers et images locaux</span>
          <strong className={styles["definitionValue"]}>
            {missingAssets.length === 0
              ? `${assets.length - externalAssets.length} disponibles`
              : `${missingAssets.length} indisponible(s)`}
          </strong>
          <p className={styles["formHelp"]}>
            {externalAssets.length} ressource(s) distante(s) n’ont pas été vérifiées par le serveur.
          </p>
        </article>
      </div>

      {missingAssets.length > 0 ? (
        <div className={styles["panel"]}>
          <ul className={styles["resourceList"]}>
            {missingAssets.map(({ path }) => (
              <li key={path}>{path}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <h2 className={styles["subsectionHeading"]}>Contenus publiés et brouillons</h2>
      <div className={`${styles["panel"]} ${styles["tableScroll"]}`}>
        <table className={styles["table"]}>
          <thead>
            <tr>
              <th scope="col">Contenu</th>
              <th scope="col">Publié</th>
              <th scope="col">Brouillon</th>
            </tr>
          </thead>
          <tbody>
            {counts.map((count) => (
              <tr key={count.label}>
                <td className={styles["tableCellPrimary"]}>{count.label}</td>
                <td>{count.error ? "—" : resultCount(count.published)}</td>
                <td>{count.error ? "—" : resultCount(count.draft)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className={styles["subsectionHeading"]}>Journaux et sauvegardes</h2>
      <div className={styles["definitionGrid"]}>
        <article className={styles["definitionCard"]}>
          <span className={styles["definitionLabel"]}>Erreurs techniques</span>
          <p className={styles["definitionText"]}>
            Aucun journal d’erreurs applicatif durable n’est configuré dans ce projet.
          </p>
          {dashboardUrl ? (
            <a
              className={styles["dashboardLink"]}
              href={`${dashboardUrl}/logs/explorer`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Consulter les journaux Supabase
            </a>
          ) : null}
        </article>
        <article className={styles["definitionCard"]}>
          <span className={styles["definitionLabel"]}>Sauvegardes</span>
          <p className={styles["definitionText"]}>
            L’application ne possède pas de catalogue de sauvegardes. Leur état est géré dans
            Supabase.
          </p>
          {dashboardUrl ? (
            <a
              className={styles["dashboardLink"]}
              href={`${dashboardUrl}/database/backups`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Consulter les sauvegardes Supabase
            </a>
          ) : null}
        </article>
      </div>
    </AdminShell>
  );
}
