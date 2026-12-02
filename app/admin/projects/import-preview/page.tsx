import Link from "next/link";

import { requireAdmin } from "../../../_lib/supabase/require-admin.server";
import { AdminShell } from "../../components/admin-shell";
import styles from "../../admin.module.css";
import { projectImportCandidates } from "../import-plan";
import { ImportConfirmation } from "./import-confirmation";

export default async function ProjectImportPreviewPage() {
  const supabase = await requireAdmin();
  const { data: existingProjects, error } = await supabase.from("projects").select("slug");

  if (error) {
    console.error("Unable to load project slugs for the import preview.", error);
  }

  const existingSlugs = new Set((existingProjects ?? []).map((project) => project.slug));
  const sourceSlugCounts = new Map<string, number>();

  for (const project of projectImportCandidates) {
    sourceSlugCounts.set(project.slug, (sourceSlugCounts.get(project.slug) ?? 0) + 1);
  }

  const preview = projectImportCandidates.map((project) => {
    return {
      slug: project.slug,
      title: project.title,
      imageCount: project.gallery.length,
      alreadyExists: existingSlugs.has(project.slug),
      duplicateInSource: (sourceSlugCounts.get(project.slug) ?? 0) > 1,
    };
  });

  const conflictFreeCount = preview.filter(
    (project) => !project.alreadyExists && !project.duplicateInSource,
  ).length;
  const hasSourceDuplicates = preview.some((project) => project.duplicateInSource);

  return (
    <AdminShell
      activeSection="projects"
      title="Aperçu du transfert des projets"
      description="Vérification en lecture seule des six projets sources et des slugs déjà enregistrés."
    >
      <Link className={styles["secondaryButton"]} href="/admin/projects">
        Retour aux projets
      </Link>

      {error ? (
        <p className={styles["notice"]} role="alert">
          Les slugs existants n’ont pas pu être vérifiés. Code Supabase : {error.code}. Aucun
          transfert ne peut être préparé sans cette vérification.
        </p>
      ) : (
        <>
          <p className={styles["notice"]} role="status">
            Récapitulatif avant confirmation. L’action d’import ne s’exécute qu’après saisie de la
            phrase de confirmation ci-dessous.
          </p>

          <section className={styles["panel"]} aria-labelledby="import-mapping-title">
            <div className={styles["importPreviewContent"]}>
              <h2 className={styles["formTitle"]} id="import-mapping-title">
                Correspondance envisagée
              </h2>
              <p>
                Les textes source <code>description</code> et <code>presentation</code> seraient
                conservés respectivement dans <code>short_description</code> et{" "}
                <code>description</code>. Le contexte, le public, l’image principale et les chemins
                de galerie seraient repris tels quels. L’ordre du tableau source servirait de{" "}
                <code>sort_order</code>; les projets seraient importés en brouillon.
              </p>
              <p>
                Le candidat conserve aussi l’objet source complet dans <code>source_details</code>{" "}
                (JSONB), y compris les champs détaillés, les textes alternatifs et les légendes. La
                colonne est requise et son accessibilité sera vérifiée avant tout contrôle de slug
                ou insertion.
              </p>
              <p>
                Slugs libres, sans doublon dans la source : <strong>{conflictFreeCount}</strong> sur{" "}
                {preview.length}. Ce décompte ne vaut pas autorisation d’import : après validation
                explicite, chaque slug sera revérifié avant insertion. Un slug existant sera ignoré,
                jamais remplacé.
              </p>
            </div>
          </section>

          <div className={`${styles["panel"]} ${styles["tableScroll"]}`}>
            <table className={styles["table"]}>
              <thead>
                <tr>
                  <th scope="col">Projet source</th>
                  <th scope="col">Slug</th>
                  <th scope="col">Images galerie</th>
                  <th scope="col">Décision prévue</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((project) => (
                  <tr key={project.slug}>
                    <td className={styles["tableCellPrimary"]}>{project.title}</td>
                    <td className={styles["tableCellMuted"]}>{project.slug}</td>
                    <td className={styles["tableCellMuted"]}>{project.imageCount}</td>
                    <td className={styles["tableCellMuted"]}>
                      {project.duplicateInSource
                        ? "Bloqué : slug dupliqué dans la source"
                        : project.alreadyExists
                          ? "Ignoré : slug déjà présent"
                          : "Slug libre — schéma et validation requis"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ImportConfirmation
            conflictFreeCount={conflictFreeCount}
            hasSourceDuplicates={hasSourceDuplicates}
          />
        </>
      )}
    </AdminShell>
  );
}
