"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";

import { AdminRecordTable } from "../components/admin-record-table";
import styles from "../admin.module.css";
import { deleteSkillAction, saveSkillAction, setSkillPublication } from "../actions";

export type AdminSkill = {
  id: string;
  name: string;
  category: string | null;
  level: number | null;
  description: string | null;
  icon: string | null;
  published: boolean;
  sort_order: number;
};

type ActionResult = Awaited<ReturnType<typeof saveSkillAction>>;

function SkillEditor({
  skill,
  onCancel,
  onSaved,
}: {
  skill: AdminSkill | null;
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
        const actionResult = await saveSkillAction(formData);
        setResult(actionResult);
        if (actionResult.status === "success") onSaved();
      } catch (error) {
        console.error("Unexpected error saving a portfolio skill.", error);
        setResult({
          status: "error",
          message: "La compétence n’a pas pu être enregistrée. Réessayez.",
        });
      }
    });
  }

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>
        {skill ? "Modifier la compétence" : "Nouvelle compétence"}
      </h2>
      <input type="hidden" name="id" value={skill?.id ?? ""} />
      <div className={styles["formGrid"]}>
        <label className={styles["formField"]}>
          <span>Nom *</span>
          <input
            className={styles["formInput"]}
            name="name"
            required
            maxLength={160}
            defaultValue={skill?.name ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Catégorie</span>
          <input
            className={styles["formInput"]}
            name="category"
            maxLength={120}
            defaultValue={skill?.category ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Icône</span>
          <select className={styles["formInput"]} name="icon" defaultValue={skill?.icon ?? ""}>
            <option value="">Aucune icône spécifique</option>
            <option value="communication">Communication</option>
            <option value="design">Design</option>
            <option value="video">Audiovisuel</option>
            <option value="ui">UI</option>
            <option value="ux">UX</option>
            <option value="project">Gestion de projet</option>
            <option value="code">Code</option>
          </select>
        </label>
        <label className={styles["formField"]}>
          <span>Niveau (facultatif, de 0 à 100)</span>
          <input
            className={styles["formInput"]}
            name="level"
            type="number"
            min="0"
            max="100"
            defaultValue={skill?.level ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description</span>
          <textarea
            className={styles["formTextarea"]}
            name="description"
            rows={4}
            maxLength={2000}
            defaultValue={skill?.description ?? ""}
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
            defaultValue={skill?.sort_order ?? 0}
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

export function SkillManager({ skills }: { skills: AdminSkill[] }) {
  const router = useRouter();
  const [editorSkill, setEditorSkill] = useState<AdminSkill | null | undefined>(undefined);
  const [pendingId, setPendingId] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null);

  function deleteSkill(skill: AdminSkill) {
    if (!window.confirm(`Supprimer la compétence « ${skill.name} » ?`)) return;
    setPendingId(skill.id);
    setFeedback(null);
    void (async () => {
      try {
        const result = await deleteSkillAction(skill.id);
        setFeedback({ message: result.message, error: result.status === "error" });
        if (result.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error deleting a portfolio skill.", error);
        setFeedback({
          message: "La compétence n’a pas pu être supprimée. Réessayez.",
          error: true,
        });
      } finally {
        setPendingId("");
      }
    })();
  }

  function togglePublication(skill: AdminSkill) {
    setPendingId(skill.id);
    setFeedback(null);
    void (async () => {
      try {
        const result = await setSkillPublication(skill.id, !skill.published);
        setFeedback({ message: result.message, error: result.status === "error" });
        if (result.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error changing a portfolio skill publication status.", error);
        setFeedback({ message: "La publication n’a pas pu être modifiée.", error: true });
      } finally {
        setPendingId("");
      }
    })();
  }

  const rows = skills.map((skill) => ({
    id: skill.id,
    cells: [
      <span className={styles["tableCellPrimary"]} key="name">
        {skill.name}
      </span>,
      <span className={styles["tableCellMuted"]} key="category">
        {skill.category || "—"}
      </span>,
      <span className={styles["tableCellMuted"]} key="level">
        {skill.level === null ? "—" : `${skill.level} %`}
      </span>,
      <span
        className={`${styles["statusBadge"]}${skill.published ? ` ${styles["statusPublished"]}` : ""}`}
        key="status"
      >
        {skill.published ? "Publiée" : "Brouillon"}
      </span>,
      <div className={styles["formActions"]} key="actions">
        <button
          className={styles["secondaryButton"]}
          type="button"
          disabled={pendingId === skill.id}
          onClick={() => togglePublication(skill)}
        >
          {pendingId === skill.id ? "..." : skill.published ? "Dépublier" : "Publier"}
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          onClick={() => setEditorSkill(skill)}
        >
          Modifier
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          disabled={pendingId === skill.id}
          onClick={() => deleteSkill(skill)}
        >
          {pendingId === skill.id ? "Suppression..." : "Supprimer"}
        </button>
      </div>,
    ],
  }));

  return (
    <>
      <div className={styles["managementHeader"]}>
        <p className={styles["managementDescription"]}>
          {skills.length} compétence(s) enregistrée(s)
        </p>
        <button
          className={styles["primaryButton"]}
          type="button"
          onClick={() => setEditorSkill(null)}
        >
          Ajouter une compétence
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
      {editorSkill !== undefined ? (
        <SkillEditor
          key={editorSkill?.id ?? "new-skill"}
          skill={editorSkill}
          onCancel={() => setEditorSkill(undefined)}
          onSaved={() => {
            setEditorSkill(undefined);
            router.refresh();
          }}
        />
      ) : null}
      <AdminRecordTable
        columns={["Compétence", "Catégorie", "Niveau", "Publication", "Actions"]}
        rows={rows}
        emptyMessage="Aucune compétence enregistrée."
      />
    </>
  );
}
