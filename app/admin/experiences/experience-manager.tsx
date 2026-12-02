"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import { timeline as localTimeline } from "@/lib/portfolio";

import { AdminRecordTable } from "../components/admin-record-table";
import styles from "../admin.module.css";
import { deleteExperienceAction, saveExperienceAction, setExperiencePublication } from "../actions";

export type AdminExperience = {
  id: string;
  title: string;
  organization: string | null;
  location: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  kind: "experience" | "formation" | null;
  published: boolean;
  sort_order: number;
};

type ActionResult = Awaited<ReturnType<typeof saveExperienceAction>>;

function ExperienceEditor({
  experience,
  onCancel,
  onSaved,
}: {
  experience: AdminExperience | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const formData = new FormData(event.currentTarget);
    startTransition(async () => {
      try {
        const actionResult = await saveExperienceAction(formData);
        setResult(actionResult);
        if (actionResult.status === "success") onSaved();
      } catch (error) {
        console.error("Unexpected error saving a portfolio experience.", error);
        setResult({
          status: "error",
          message: "Cette entrée n’a pas pu être enregistrée. Réessayez.",
        });
      }
    });
  }

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>
        {experience ? "Modifier le parcours" : "Nouvelle entrée du parcours"}
      </h2>
      <input type="hidden" name="id" value={experience?.id ?? ""} />
      <div className={styles["formGrid"]}>
        <label className={styles["formField"]}>
          <span>Intitulé *</span>
          <input
            className={styles["formInput"]}
            name="title"
            required
            maxLength={160}
            defaultValue={experience?.title ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Type</span>
          <select
            className={styles["formInput"]}
            name="kind"
            defaultValue={experience?.kind ?? "experience"}
          >
            <option value="experience">Expérience</option>
            <option value="formation">Formation</option>
          </select>
        </label>
        <label className={styles["formField"]}>
          <span>Organisation ou établissement</span>
          <input
            className={styles["formInput"]}
            name="organization"
            maxLength={200}
            defaultValue={experience?.organization ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Lieu</span>
          <input
            className={styles["formInput"]}
            name="location"
            maxLength={200}
            defaultValue={experience?.location ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Date de début</span>
          <input
            className={styles["formInput"]}
            name="start_date"
            type="date"
            defaultValue={experience?.start_date ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Date de fin (laisser vide si en cours)</span>
          <input
            className={styles["formInput"]}
            name="end_date"
            type="date"
            defaultValue={experience?.end_date ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description</span>
          <textarea
            className={styles["formTextarea"]}
            name="description"
            maxLength={5000}
            rows={4}
            defaultValue={experience?.description ?? ""}
          />
          <span className={styles["formHelp"]}>
            Le texte saisi n’est pas traduit automatiquement.
          </span>
        </label>
        <label className={styles["formField"]}>
          <span>Ordre d’affichage</span>
          <input
            className={styles["formInput"]}
            name="sort_order"
            type="number"
            min="0"
            max="100000"
            defaultValue={experience?.sort_order ?? 0}
          />
        </label>
      </div>
      {result ? (
        <p
          className={styles[result.status === "error" ? "notice" : "formSuccess"]}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
        </p>
      ) : null}
      <div className={styles["formActions"]}>
        <button className={styles["primaryButton"]} type="submit" disabled={pending}>
          {pending ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button className={styles["secondaryButton"]} type="button" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("fr-FR", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function formatExperiencePeriod(experience: AdminExperience) {
  if (!experience.start_date && !experience.end_date) {
    return localTimeline.find(({ title }) => title === experience.title)?.period ?? "—";
  }

  return `${formatDate(experience.start_date)} – ${
    experience.end_date ? formatDate(experience.end_date) : "En cours"
  }`;
}

export function ExperienceManager({ experiences }: { experiences: AdminExperience[] }) {
  const router = useRouter();
  const [editorExperience, setEditorExperience] = useState<AdminExperience | null | undefined>(
    undefined,
  );
  const [pendingId, setPendingId] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null);

  function deleteExperience(experience: AdminExperience) {
    if (!window.confirm(`Supprimer « ${experience.title} » du parcours ?`)) return;
    setPendingId(experience.id);
    setFeedback(null);
    void (async () => {
      try {
        const result = await deleteExperienceAction(experience.id);
        setFeedback({ message: result.message, error: result.status === "error" });
        if (result.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error deleting a portfolio experience.", error);
        setFeedback({ message: "Cette entrée n’a pas pu être supprimée. Réessayez.", error: true });
      } finally {
        setPendingId("");
      }
    })();
  }

  function togglePublication(experience: AdminExperience) {
    setPendingId(experience.id);
    setFeedback(null);
    void (async () => {
      try {
        const result = await setExperiencePublication(experience.id, !experience.published);
        setFeedback({ message: result.message, error: result.status === "error" });
        if (result.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error changing an experience publication status.", error);
        setFeedback({ message: "La publication n’a pas pu être modifiée.", error: true });
      } finally {
        setPendingId("");
      }
    })();
  }

  const rows = experiences.map((experience) => ({
    id: experience.id,
    cells: [
      <span className={styles["tableCellPrimary"]} key="title">
        {experience.title}
      </span>,
      <span className={styles["tableCellMuted"]} key="kind">
        {experience.kind === "formation" ? "Formation" : "Expérience"}
      </span>,
      <span className={styles["tableCellMuted"]} key="organization">
        {experience.organization || "—"}
      </span>,
      <span className={styles["tableCellMuted"]} key="location">
        {experience.location || "—"}
      </span>,
      <span className={styles["tableCellMuted"]} key="period">
        {formatExperiencePeriod(experience)}
      </span>,
      <span
        className={`${styles["statusBadge"]}${experience.published ? ` ${styles["statusPublished"]}` : ""}`}
        key="status"
      >
        {experience.published ? "Publiée" : "Brouillon"}
      </span>,
      <div className={styles["formActions"]} key="actions">
        <button
          className={styles["secondaryButton"]}
          type="button"
          disabled={pendingId === experience.id}
          onClick={() => togglePublication(experience)}
        >
          {pendingId === experience.id ? "..." : experience.published ? "Dépublier" : "Publier"}
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          onClick={() => setEditorExperience(experience)}
        >
          Modifier
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          disabled={pendingId === experience.id}
          onClick={() => deleteExperience(experience)}
        >
          {pendingId === experience.id ? "Suppression..." : "Supprimer"}
        </button>
      </div>,
    ],
  }));

  return (
    <>
      <div className={styles["managementHeader"]}>
        <p className={styles["managementDescription"]}>
          {experiences.length} entrée(s) enregistrée(s)
        </p>
        <button
          className={styles["primaryButton"]}
          type="button"
          onClick={() => setEditorExperience(null)}
        >
          Ajouter une entrée
        </button>
      </div>
      {feedback ? (
        <p
          className={styles[feedback.error ? "notice" : "formSuccess"]}
          role={feedback.error ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      ) : null}
      {editorExperience !== undefined ? (
        <ExperienceEditor
          key={editorExperience?.id ?? "new-experience"}
          experience={editorExperience}
          onCancel={() => setEditorExperience(undefined)}
          onSaved={() => {
            setEditorExperience(undefined);
            router.refresh();
          }}
        />
      ) : null}
      <AdminRecordTable
        columns={["Intitulé", "Type", "Organisation", "Lieu", "Période", "Publication", "Actions"]}
        rows={rows}
        emptyMessage="Aucune expérience ou formation enregistrée."
      />
    </>
  );
}
