"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import styles from "../../admin.module.css";
import { importPortfolioProjectsAction } from "../actions";

type ImportResult = Awaited<ReturnType<typeof importPortfolioProjectsAction>>;

export function ImportConfirmation({
  conflictFreeCount,
  hasSourceDuplicates,
}: {
  conflictFreeCount: number;
  hasSourceDuplicates: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmation, setConfirmation] = useState("");
  const [result, setResult] = useState<ImportResult | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      const actionResult = await importPortfolioProjectsAction(formData);
      setResult(actionResult);

      if (actionResult.status === "success") {
        router.refresh();
      }
    });
  }

  const canImport =
    confirmation === "IMPORTER LES PROJETS" && conflictFreeCount > 0 && !hasSourceDuplicates;

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>Confirmation explicite</h2>
      <p className={styles["managementDescription"]}>
        Relisez le récapitulatif ci-dessus. L’import créera uniquement les projets dont le slug est
        encore libre et les laissera en brouillon. Il ne modifiera aucun projet existant.
      </p>
      <label className={styles["formField"]} htmlFor="project-import-confirmation">
        <span>Tapez « IMPORTER LES PROJETS » pour confirmer</span>
        <input
          autoComplete="off"
          className={styles["formInput"]}
          id="project-import-confirmation"
          name="confirmation"
          onChange={(event) => setConfirmation(event.currentTarget.value)}
          value={confirmation}
        />
      </label>

      {result ? (
        <p
          className={styles[result.status === "error" ? "notice" : "formSuccess"]}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
          {result.status === "success" && result.skippedSlugs.length > 0
            ? ` Slugs ignorés : ${result.skippedSlugs.join(", ")}.`
            : ""}
        </p>
      ) : null}

      <div className={styles["formActions"]}>
        <button className={styles["primaryButton"]} type="submit" disabled={!canImport || pending}>
          {pending ? "Import en cours..." : "Confirmer l’import"}
        </button>
      </div>
    </form>
  );
}
