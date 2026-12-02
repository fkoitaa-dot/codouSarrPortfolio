"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";

import {
  getCertificationDocumentError,
  getCertificationDocumentMimeType,
} from "../../_lib/certifications";
import { AdminRecordTable } from "../components/admin-record-table";
import styles from "../admin.module.css";
import {
  deleteCertificationAction,
  discardUnreferencedCertificationDocumentAction,
  saveCertificationAction,
  setCertificationPublication,
} from "./actions";
import { uploadCertificationDocument } from "./document-upload";

export type AdminCertification = {
  id: string;
  name: string;
  name_en: string | null;
  issuer: string | null;
  issuer_en: string | null;
  description: string | null;
  description_en: string | null;
  obtained_on: string | null;
  expires_on: string | null;
  verification_url: string | null;
  published: boolean;
  sort_order: number;
  credential_id: string | null;
  document_path: string | null;
  document_name: string | null;
  document_size_bytes: number | null;
  document_mime_type: string | null;
  document_is_public: boolean;
  document_preview_url: string | null;
  document_download_url: string | null;
};

type ActionResult = Awaited<ReturnType<typeof saveCertificationAction>>;

async function cleanupUploadedDocument(certificationId: string, path: string) {
  try {
    return await discardUnreferencedCertificationDocumentAction(certificationId, path);
  } catch (error) {
    console.error("Unable to clean up an unreferenced certification upload.", error);
    return null;
  }
}

function formatFileSize(size: number) {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(2)} Mo`
    : `${(size / 1024).toFixed(0)} Ko`;
}

function CertificationEditor({
  certification,
  onCancel,
  onSaved,
}: {
  certification: AdminCertification | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState("");
  const [removeDocument, setRemoveDocument] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const id = certification?.id ?? "";
  const isExistingCertification = Boolean(certification?.name);

  useEffect(() => {
    if (!file) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    if (file) {
      const validationError = getCertificationDocumentError(file);
      if (validationError) {
        setFileError(validationError);
        return;
      }
    }

    setPending(true);
    setUploadProgress(null);
    const formData = new FormData(event.currentTarget);
    let uploadedPath: string | null = null;

    try {
      if (file) {
        setUploadProgress(0);
        const uploaded = await uploadCertificationDocument(file, id, setUploadProgress, (path) => {
          uploadedPath = path;
        });
        uploadedPath = uploaded.path;
        formData.set("document_path", uploaded.path);
        formData.set("document_mime_type", uploaded.mimeType);
        formData.set("document_name", uploaded.fileName);
        formData.set("document_size_bytes", String(uploaded.fileSizeBytes));
      } else if (removeDocument) {
        formData.set("document_path", "");
        formData.set("document_mime_type", "");
        formData.set("document_name", "");
        formData.set("document_size_bytes", "");
        formData.set("document_is_public", "false");
      }

      formData.set(
        "document_is_public",
        formData.get("document_is_public") === "on" && !removeDocument ? "true" : "false",
      );
      formData.set("published", formData.get("published") === "on" ? "true" : "false");

      const actionResult = await saveCertificationAction(formData);
      setResult(actionResult);
      if (actionResult.status === "success") {
        onSaved();
      } else if (uploadedPath) {
        const cleanup = await cleanupUploadedDocument(id, uploadedPath);
        if (!cleanup || cleanup.status === "error") {
          setResult({
            status: "error",
            message: `${actionResult.message} Le document temporaire reste privé dans Storage.`,
          });
        }
      }
    } catch (error) {
      console.error("Unexpected error saving a portfolio certification.", error);
      if (uploadedPath) {
        const cleanup = await cleanupUploadedDocument(id, uploadedPath);
        setResult({
          status: "error",
          message:
            cleanup?.status === "success"
              ? "La certification n’a pas pu être enregistrée. Le document temporaire a été retiré."
              : "La certification n’a pas pu être enregistrée et le document temporaire reste privé dans Storage.",
        });
      } else {
        setResult({
          status: "error",
          message: "La certification n’a pas pu être enregistrée. Réessayez.",
        });
      }
    } finally {
      setPending(false);
      setUploadProgress(null);
    }
  }

  const selectedMimeType = file ? getCertificationDocumentMimeType(file.name) : null;
  const activePreviewUrl =
    previewUrl ?? (removeDocument ? null : certification?.document_preview_url);
  const activeMimeType = selectedMimeType ?? certification?.document_mime_type;

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>
        {isExistingCertification ? "Modifier la certification" : "Nouvelle certification"}
      </h2>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="document_path" value={certification?.document_path ?? ""} />
      <input type="hidden" name="document_name" value={certification?.document_name ?? ""} />
      <input
        type="hidden"
        name="document_size_bytes"
        value={certification?.document_size_bytes ?? ""}
      />
      <input
        type="hidden"
        name="document_mime_type"
        value={certification?.document_mime_type ?? ""}
      />
      <div className={styles["formGrid"]}>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Nom de la certification *</span>
          <input
            className={styles["formInput"]}
            name="name"
            required
            maxLength={180}
            defaultValue={certification?.name ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Nom en anglais (facultatif)</span>
          <input
            className={styles["formInput"]}
            name="name_en"
            maxLength={180}
            defaultValue={certification?.name_en ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Organisme émetteur</span>
          <input
            className={styles["formInput"]}
            name="issuer"
            maxLength={180}
            defaultValue={certification?.issuer ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Organisme en anglais</span>
          <input
            className={styles["formInput"]}
            name="issuer_en"
            maxLength={180}
            defaultValue={certification?.issuer_en ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Date d’obtention</span>
          <input
            className={styles["formInput"]}
            name="obtained_on"
            type="date"
            defaultValue={certification?.obtained_on ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Date d’expiration</span>
          <input
            className={styles["formInput"]}
            name="expires_on"
            type="date"
            defaultValue={certification?.expires_on ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description</span>
          <textarea
            className={styles["formTextarea"]}
            name="description"
            rows={3}
            maxLength={3000}
            defaultValue={certification?.description ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description en anglais</span>
          <textarea
            className={styles["formTextarea"]}
            name="description_en"
            rows={3}
            maxLength={3000}
            defaultValue={certification?.description_en ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Identifiant de certification (privé)</span>
          <input
            className={styles["formInput"]}
            name="credential_id"
            maxLength={180}
            defaultValue={certification?.credential_id ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Lien de vérification (HTTPS)</span>
          <input
            className={styles["formInput"]}
            name="verification_url"
            type="url"
            inputMode="url"
            maxLength={2048}
            defaultValue={certification?.verification_url ?? ""}
            placeholder="https://"
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Document justificatif (PDF, JPEG, PNG ou WEBP, 10 Mo maximum)</span>
          <input
            className={styles["formInput"]}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const nextFile = event.currentTarget.files?.[0] ?? null;
              setFile(nextFile);
              setRemoveDocument(false);
              setResult(null);
              setFileError(nextFile ? (getCertificationDocumentError(nextFile) ?? "") : "");
            }}
          />
          {file ? (
            <span className={styles["formHelp"]}>
              Fichier sélectionné : {file.name} · {formatFileSize(file.size)}
            </span>
          ) : certification?.document_path && !removeDocument ? (
            <span className={styles["formHelp"]}>
              Document enregistré : {certification.document_name ?? "fichier"} ·{" "}
              {certification.document_size_bytes
                ? formatFileSize(certification.document_size_bytes)
                : "taille inconnue"}
            </span>
          ) : (
            <span className={styles["formHelp"]}>Aucun document enregistré.</span>
          )}
          {fileError ? (
            <span className={styles["notice"]} role="alert">
              {fileError}
            </span>
          ) : null}
          {uploadProgress !== null ? (
            <progress
              className={styles["imagePickerProgress"]}
              value={uploadProgress}
              max={100}
              aria-label="Progression du téléversement"
            />
          ) : null}
        </label>
        {activePreviewUrl && activeMimeType?.startsWith("image/") ? (
          <div className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
            <span>Aperçu du document</span>
            <img className={styles["certificationPreviewImage"]} src={activePreviewUrl} alt="" />
          </div>
        ) : activePreviewUrl && activeMimeType === "application/pdf" ? (
          <div className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
            <span>Aperçu du document PDF</span>
            <iframe
              className={styles["certificationPreviewPdf"]}
              src={activePreviewUrl}
              title={`Aperçu de ${file?.name ?? certification?.document_name ?? "la certification"}`}
            />
          </div>
        ) : null}
        {certification?.document_preview_url && !removeDocument ? (
          <div className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
            <span>Accès au document enregistré</span>
            <div className={styles["formActions"]}>
              <a
                className={styles["secondaryButton"]}
                href={certification.document_preview_url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Ouvrir
              </a>
              {certification.document_download_url ? (
                <a
                  className={styles["secondaryButton"]}
                  href={certification.document_download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Télécharger
                </a>
              ) : null}
            </div>
          </div>
        ) : null}
        <label className={`${styles["settingCheckbox"]} ${styles["formFieldFull"]}`}>
          <input
            type="checkbox"
            name="document_is_public"
            defaultChecked={certification?.document_is_public ?? false}
            disabled={!file && (!certification?.document_path || removeDocument)}
          />
          <span>
            Autoriser les visiteurs à consulter ce document si la certification est publiée
          </span>
        </label>
        <label className={`${styles["settingCheckbox"]} ${styles["formFieldFull"]}`}>
          <input
            type="checkbox"
            name="published"
            defaultChecked={certification?.published ?? false}
          />
          <span>Publier cette certification sur le portfolio public</span>
        </label>
        <label className={styles["formField"]}>
          <span>Ordre d’affichage</span>
          <input
            className={styles["formInput"]}
            name="sort_order"
            type="number"
            min="0"
            max="100000"
            defaultValue={certification?.sort_order ?? 0}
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
        <button
          className={styles["primaryButton"]}
          type="submit"
          disabled={pending || Boolean(fileError)}
        >
          {pending ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          onClick={onCancel}
          disabled={pending}
        >
          Annuler
        </button>
        {certification?.document_path && !removeDocument ? (
          <button
            className={styles["secondaryButton"]}
            type="button"
            onClick={() => {
              setRemoveDocument(true);
              setFile(null);
              setResult(null);
            }}
            disabled={pending}
          >
            Retirer le document
          </button>
        ) : null}
      </div>
      {removeDocument ? (
        <p className={styles["formHelp"]} role="status">
          Le document sera retiré de cette certification après l’enregistrement.
        </p>
      ) : null}
    </form>
  );
}

export function CertificationManager({ certifications }: { certifications: AdminCertification[] }) {
  const router = useRouter();
  const [editorCertification, setEditorCertification] = useState<
    AdminCertification | null | undefined
  >(undefined);
  const [pendingId, setPendingId] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null);
  const [, startTransition] = useTransition();

  function deleteCertification(certification: AdminCertification) {
    if (!window.confirm(`Supprimer « ${certification.name} » et sa référence au document ?`))
      return;
    setPendingId(certification.id);
    setFeedback(null);
    void (async () => {
      try {
        const result = await deleteCertificationAction(certification.id);
        setFeedback({ message: result.message, error: result.status === "error" });
        if (result.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error deleting a portfolio certification.", error);
        setFeedback({
          message: "La certification n’a pas pu être supprimée. Réessayez.",
          error: true,
        });
      } finally {
        setPendingId("");
      }
    })();
  }

  function togglePublication(certification: AdminCertification) {
    setPendingId(certification.id);
    setFeedback(null);
    void (async () => {
      try {
        const result = await setCertificationPublication(
          certification.id,
          !certification.published,
        );
        setFeedback({ message: result.message, error: result.status === "error" });
        if (result.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error changing certification publication.", error);
        setFeedback({ message: "La publication n’a pas pu être modifiée.", error: true });
      } finally {
        setPendingId("");
      }
    })();
  }

  const rows = certifications.map((certification) => ({
    id: certification.id,
    cells: [
      <span className={styles["tableCellPrimary"]} key="name">
        {certification.name}
      </span>,
      <span className={styles["tableCellMuted"]} key="issuer">
        {certification.issuer || "—"}
      </span>,
      <span className={styles["tableCellMuted"]} key="obtained">
        {certification.obtained_on ?? "—"}
      </span>,
      <span
        className={`${styles["statusBadge"]}${certification.published ? ` ${styles["statusPublished"]}` : ""}`}
        key="status"
      >
        {certification.published ? "Publiée" : "Brouillon"}
      </span>,
      <div className={styles["formActions"]} key="actions">
        <button
          className={styles["secondaryButton"]}
          type="button"
          disabled={pendingId === certification.id}
          onClick={() => togglePublication(certification)}
        >
          {pendingId === certification.id
            ? "..."
            : certification.published
              ? "Dépublier"
              : "Publier"}
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          onClick={() => setEditorCertification(certification)}
        >
          Modifier
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          disabled={pendingId === certification.id}
          onClick={() => deleteCertification(certification)}
        >
          {pendingId === certification.id ? "Suppression..." : "Supprimer"}
        </button>
      </div>,
    ],
  }));

  return (
    <>
      <div className={styles["managementHeader"]}>
        <p className={styles["managementDescription"]}>
          {certifications.length} certification(s) enregistrée(s)
        </p>
        <button
          className={styles["primaryButton"]}
          type="button"
          onClick={() =>
            setEditorCertification({
              id: crypto.randomUUID(),
              name: "",
              name_en: null,
              issuer: null,
              issuer_en: null,
              description: null,
              description_en: null,
              obtained_on: null,
              expires_on: null,
              verification_url: null,
              published: false,
              sort_order: 0,
              credential_id: null,
              document_path: null,
              document_name: null,
              document_size_bytes: null,
              document_mime_type: null,
              document_is_public: false,
              document_preview_url: null,
              document_download_url: null,
            })
          }
        >
          Ajouter une certification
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
      {editorCertification !== undefined ? (
        <CertificationEditor
          key={editorCertification?.id ?? "new-certification"}
          certification={editorCertification}
          onCancel={() => setEditorCertification(undefined)}
          onSaved={() => {
            setEditorCertification(undefined);
            startTransition(() => router.refresh());
          }}
        />
      ) : null}
      <AdminRecordTable
        columns={["Certification", "Organisme", "Obtention", "Publication", "Actions"]}
        rows={rows}
        emptyMessage="Aucune certification enregistrée."
      />
    </>
  );
}
