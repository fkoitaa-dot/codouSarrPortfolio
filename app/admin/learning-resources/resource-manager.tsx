"use client";

import { BookOpen, Download, ExternalLink, FileText, Plus, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { z } from "zod";

import {
  getLearningResourceFileMimeType,
  isSafeLearningResourceUrl,
  learningResourceTypeLabels,
  learningResourceTypes,
  LEARNING_RESOURCE_BUCKET,
  MAX_LEARNING_RESOURCE_FILE_BYTES,
  type LearningResourceRecord,
  type LearningResourceType,
} from "../../_lib/learning-resources";
import { uploadWithSignedUrl } from "../../_lib/supabase/signed-upload.client";
import styles from "../admin.module.css";
import { deleteLearningResourceAction, saveLearningResourceAction } from "./actions";

const uploadResponseSchema = z.object({
  path: z.string(),
  token: z.string().min(1),
  file_name: z.string(),
  file_size_bytes: z.number().int(),
  file_mime_type: z.string(),
});

type ActionResult = Awaited<ReturnType<typeof saveLearningResourceAction>>;

function createNewResource(): LearningResourceRecord {
  const now = new Date().toISOString();
  return {
    id: crypto.randomUUID(),
    title: "",
    description: null,
    resource_type: "file",
    external_url: null,
    module_name: null,
    topic: null,
    skill: null,
    added_on: now.slice(0, 10),
    personal_notes: null,
    file_path: null,
    file_name: null,
    file_size_bytes: null,
    file_mime_type: null,
    created_at: now,
    updated_at: now,
  };
}

function formatFileSize(size: number) {
  return size >= 1024 * 1024
    ? `${(size / (1024 * 1024)).toFixed(2)} Mo`
    : `${(size / 1024).toFixed(0)} Ko`;
}

function normalize(value: string | null) {
  return value?.trim().toLocaleLowerCase("fr") ?? "";
}

function distinctValues(
  resources: LearningResourceRecord[],
  key: "module_name" | "topic" | "skill",
) {
  return [...new Set(resources.map((resource) => resource[key]?.trim()).filter(Boolean))]
    .sort((left, right) => left!.localeCompare(right!, "fr"))
    .filter((value): value is string => Boolean(value));
}

function cleanupPath(id: string, path: string) {
  return fetch(`/api/admin/learning-resources/${id}/file`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ path }),
  });
}

function ResourceEditor({
  resource,
  resources,
  onCancel,
  onSaved,
}: {
  resource: LearningResourceRecord;
  resources: LearningResourceRecord[];
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [resourceType, setResourceType] = useState<LearningResourceType>(resource.resource_type);
  const [file, setFile] = useState<File | null>(null);
  const [removeFile, setRemoveFile] = useState(false);
  const [fileError, setFileError] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const isExisting = Boolean(resource.title);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);

    if (resourceType === "file" && file) {
      const expectedMime = getLearningResourceFileMimeType(file.name);
      if (file.size === 0) {
        setFileError("Le fichier est vide.");
        return;
      }
      if (file.size > MAX_LEARNING_RESOURCE_FILE_BYTES) {
        setFileError("Le fichier dépasse la limite de 10 Mo.");
        return;
      }
      if (!expectedMime || file.type !== expectedMime) {
        setFileError("Le format ou le type MIME du fichier n’est pas pris en charge.");
        return;
      }
    } else if (resourceType === "file" && !resource.file_path) {
      setFileError("Sélectionnez un fichier pour cette ressource.");
      return;
    }

    setPending(true);
    setFileError("");
    const formData = new FormData(event.currentTarget);
    let uploadedPath: string | null = null;

    try {
      if (resourceType === "file" && file) {
        const uploadResponse = await fetch(
          `/api/admin/learning-resources/${resource.id}/upload-url`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              file_name: file.name,
              file_size_bytes: file.size,
              file_mime_type: file.type,
            }),
          },
        );
        const uploadPayload: unknown = await uploadResponse.json();
        if (!uploadResponse.ok) {
          const errorMessage =
            typeof uploadPayload === "object" &&
            uploadPayload !== null &&
            "error" in uploadPayload &&
            typeof uploadPayload.error === "string"
              ? uploadPayload.error
              : "Le téléversement a échoué.";
          setResult({ status: "error", message: errorMessage });
          return;
        }

        const uploaded = uploadResponseSchema.safeParse(uploadPayload);
        if (!uploaded.success) {
          setResult({
            status: "error",
            message: "Supabase a renvoyé une réponse de téléversement invalide.",
          });
          return;
        }

        uploadedPath = uploaded.data.path;
        await uploadWithSignedUrl({
          bucket: LEARNING_RESOURCE_BUCKET,
          path: uploaded.data.path,
          token: uploaded.data.token,
          file,
          contentType: uploaded.data.file_mime_type,
        });
        formData.set("file_path", uploaded.data.path);
        formData.set("file_name", uploaded.data.file_name);
        formData.set("file_size_bytes", String(uploaded.data.file_size_bytes));
        formData.set("file_mime_type", uploaded.data.file_mime_type);
      } else if (resourceType !== "file" || removeFile) {
        formData.set("file_path", "");
        formData.set("file_name", "");
        formData.set("file_size_bytes", "");
        formData.set("file_mime_type", "");
      }

      const saveResult = await saveLearningResourceAction(formData);
      setResult(saveResult);
      if (saveResult.status === "success") {
        onSaved();
        return;
      }

      if (uploadedPath) {
        const cleanupResponse = await cleanupPath(resource.id, uploadedPath);
        if (!cleanupResponse.ok) {
          setResult({
            status: "error",
            message: `${saveResult.message} Le nouveau fichier reste privé dans le stockage.`,
          });
        }
      }
    } catch (error) {
      console.error("Unexpected error saving a personal learning resource.", error);
      if (uploadedPath) {
        let cleanupSucceeded = false;
        try {
          cleanupSucceeded = (await cleanupPath(resource.id, uploadedPath)).ok;
        } catch (cleanupError) {
          console.error("Unable to clean up a failed learning resource upload.", cleanupError);
        }
        setResult({
          status: "error",
          message: cleanupSucceeded
            ? "La ressource n’a pas pu être enregistrée. Le fichier temporaire a été retiré."
            : "La ressource n’a pas pu être enregistrée. Le fichier reste privé dans le stockage.",
        });
      } else {
        setResult({
          status: "error",
          message:
            "La ressource n’a pas pu être enregistrée. Vérifiez votre connexion et réessayez.",
        });
      }
    } finally {
      setPending(false);
    }
  }

  const isFileResource = resourceType === "file";

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>
        {isExisting ? "Modifier la ressource" : "Ajouter une ressource"}
      </h2>
      <input type="hidden" name="id" value={resource.id} />
      <input type="hidden" name="file_path" value={removeFile ? "" : (resource.file_path ?? "")} />
      <input type="hidden" name="file_name" value={removeFile ? "" : (resource.file_name ?? "")} />
      <input
        type="hidden"
        name="file_size_bytes"
        value={removeFile ? "" : (resource.file_size_bytes ?? "")}
      />
      <input
        type="hidden"
        name="file_mime_type"
        value={removeFile ? "" : (resource.file_mime_type ?? "")}
      />
      <div className={styles["formGrid"]}>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Titre *</span>
          <input
            className={styles["formInput"]}
            name="title"
            required
            maxLength={180}
            defaultValue={resource.title}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Type de ressource *</span>
          <select
            className={styles["formInput"]}
            name="resource_type"
            value={resourceType}
            onChange={(event) => {
              const nextType = learningResourceTypes.find(
                (type) => type === event.currentTarget.value,
              );
              if (!nextType) return;
              setResourceType(nextType);
              setFileError("");
              setFile(null);
              setRemoveFile(nextType !== "file" && Boolean(resource.file_path));
              if (nextType === "file") setRemoveFile(false);
            }}
          >
            {learningResourceTypes.map((type) => (
              <option value={type} key={type}>
                {learningResourceTypeLabels[type]}
              </option>
            ))}
          </select>
        </label>
        <label className={styles["formField"]}>
          <span>Date d’ajout *</span>
          <input
            className={styles["formInput"]}
            type="date"
            name="added_on"
            required
            defaultValue={resource.added_on}
          />
        </label>
        {isFileResource ? (
          <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
            <span>Fichier (PDF, DOC/DOCX, PPT/PPTX, XLS/XLSX, JPG/JPEG, PNG — 10 Mo maximum)</span>
            <input
              className={styles["formInput"]}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,image/jpeg,image/png"
              onChange={(event) => {
                const nextFile = event.currentTarget.files?.[0] ?? null;
                setFile(nextFile);
                setRemoveFile(false);
                setResult(null);
                if (!nextFile) {
                  setFileError("");
                  return;
                }

                const mimeType = getLearningResourceFileMimeType(nextFile.name);
                setFileError(
                  nextFile.size > MAX_LEARNING_RESOURCE_FILE_BYTES
                    ? "Le fichier dépasse la limite de 10 Mo."
                    : !mimeType || nextFile.type !== mimeType
                      ? "Le format ou le type MIME du fichier n’est pas pris en charge."
                      : "",
                );
              }}
            />
            {file ? (
              <span className={styles["formHelp"]}>
                Sélectionné : {file.name} · {formatFileSize(file.size)}
              </span>
            ) : resource.file_path && !removeFile ? (
              <span className={styles["formHelp"]}>
                Fichier enregistré : {resource.file_name ?? "fichier"} ·{" "}
                {resource.file_size_bytes
                  ? formatFileSize(resource.file_size_bytes)
                  : "taille inconnue"}
              </span>
            ) : (
              <span className={styles["formHelp"]}>Aucun fichier enregistré.</span>
            )}
            {fileError ? (
              <span className={styles["notice"]} role="alert">
                {fileError}
              </span>
            ) : null}
          </label>
        ) : (
          <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
            <span>URL externe (HTTPS) *</span>
            <input
              className={styles["formInput"]}
              name="external_url"
              type="url"
              required
              maxLength={2048}
              defaultValue={resource.external_url ?? ""}
              placeholder="https://"
            />
            <span className={styles["formHelp"]}>
              Le lien s’ouvrira dans un nouvel onglet. Seules les adresses HTTPS sont acceptées.
            </span>
          </label>
        )}
        {isFileResource ? <input type="hidden" name="external_url" value="" /> : null}
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description</span>
          <textarea
            className={styles["formTextarea"]}
            name="description"
            maxLength={3000}
            defaultValue={resource.description ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Module (facultatif)</span>
          <input
            className={styles["formInput"]}
            name="module_name"
            list={`modules-${resource.id}`}
            maxLength={120}
            defaultValue={resource.module_name ?? ""}
          />
          <datalist id={`modules-${resource.id}`}>
            {distinctValues(resources, "module_name").map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </label>
        <label className={styles["formField"]}>
          <span>Thématique (facultative)</span>
          <input
            className={styles["formInput"]}
            name="topic"
            list={`topics-${resource.id}`}
            maxLength={120}
            defaultValue={resource.topic ?? ""}
          />
          <datalist id={`topics-${resource.id}`}>
            {distinctValues(resources, "topic").map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </label>
        <label className={styles["formField"]}>
          <span>Compétence associée (facultative)</span>
          <input
            className={styles["formInput"]}
            name="skill"
            list={`skills-${resource.id}`}
            maxLength={120}
            defaultValue={resource.skill ?? ""}
          />
          <datalist id={`skills-${resource.id}`}>
            {distinctValues(resources, "skill").map((value) => (
              <option key={value} value={value} />
            ))}
          </datalist>
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Notes personnelles</span>
          <textarea
            className={styles["formTextarea"]}
            name="personal_notes"
            maxLength={5000}
            defaultValue={resource.personal_notes ?? ""}
          />
        </label>
      </div>
      {resource.file_path && !removeFile && isFileResource ? (
        <p className={styles["formHelp"]} role="status">
          Le remplacement du fichier sera appliqué après l’enregistrement.
        </p>
      ) : null}
      {resource.file_path && isFileResource && !removeFile ? (
        <div className={styles["formActions"]}>
          <button
            className={styles["secondaryButton"]}
            type="button"
            onClick={() => {
              setRemoveFile(true);
              setFile(null);
              setResult(null);
            }}
            disabled={pending}
          >
            Retirer le fichier
          </button>
        </div>
      ) : null}
      {removeFile ? (
        <p className={styles["formHelp"]} role="status">
          Le fichier privé sera retiré après l’enregistrement de cette modification.
        </p>
      ) : null}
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
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
        <button
          className={styles["secondaryButton"]}
          type="button"
          onClick={onCancel}
          disabled={pending}
        >
          Annuler
        </button>
      </div>
    </form>
  );
}

export function LearningResourceManager({ resources }: { resources: LearningResourceRecord[] }) {
  const router = useRouter();
  const [editorResource, setEditorResource] = useState<LearningResourceRecord | null>(null);
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");
  const [topicFilter, setTopicFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [pendingId, setPendingId] = useState("");
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null);

  const visibleResources = resources.filter((resource) => {
    const matchesTitle = normalize(resource.title).includes(normalize(query));
    const matchesModule = !moduleFilter || resource.module_name === moduleFilter;
    const matchesTopic = !topicFilter || resource.topic === topicFilter;
    const matchesType = !typeFilter || resource.resource_type === typeFilter;
    return matchesTitle && matchesModule && matchesTopic && matchesType;
  });

  async function deleteResource(resource: LearningResourceRecord) {
    if (!window.confirm(`Supprimer la ressource « ${resource.title} » ?`)) return;
    setPendingId(resource.id);
    setFeedback(null);
    try {
      const result = await deleteLearningResourceAction(resource.id);
      setFeedback({ message: result.message, error: result.status === "error" });
      if (result.status === "success") router.refresh();
    } catch (error) {
      console.error("Unable to delete a personal learning resource.", error);
      setFeedback({ message: "La ressource n’a pas pu être supprimée.", error: true });
    } finally {
      setPendingId("");
    }
  }

  const rows = visibleResources.map((resource) => {
    const externalUrl =
      resource.resource_type !== "file" &&
      resource.external_url &&
      isSafeLearningResourceUrl(resource.external_url)
        ? resource.external_url
        : null;

    return {
      id: resource.id,
      resource,
      externalUrl,
    };
  });
  const moduleOptions = distinctValues(resources, "module_name");
  const topicOptions = distinctValues(resources, "topic");

  return (
    <>
      <div className={styles["managementHeader"]}>
        <p className={styles["managementDescription"]}>
          {resources.length} ressource{resources.length === 1 ? "" : "s"} dans votre bibliothèque
        </p>
        <button
          className={styles["primaryButton"]}
          type="button"
          onClick={() => {
            setFeedback(null);
            setEditorResource(createNewResource());
          }}
        >
          <Plus aria-hidden="true" size={16} />
          Ajouter une ressource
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
      {editorResource ? (
        <ResourceEditor
          key={editorResource.id}
          resource={editorResource}
          resources={resources}
          onCancel={() => setEditorResource(null)}
          onSaved={() => {
            setEditorResource(null);
            router.refresh();
          }}
        />
      ) : null}
      <section className={styles["resourceFilters"]} aria-label="Recherche et filtres">
        <label className={styles["resourceSearch"]}>
          <Search size={16} aria-hidden="true" />
          <span className={styles["visuallyHidden"]}>Rechercher par titre</span>
          <input
            className={styles["formInput"]}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Rechercher par titre…"
          />
        </label>
        <label className={styles["resourceFilter"]}>
          <span>Module</span>
          <select
            className={styles["formInput"]}
            value={moduleFilter}
            onChange={(event) => setModuleFilter(event.currentTarget.value)}
          >
            <option value="">Tous les modules</option>
            {moduleOptions.map((value) => (
              <option value={value} key={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className={styles["resourceFilter"]}>
          <span>Thématique</span>
          <select
            className={styles["formInput"]}
            value={topicFilter}
            onChange={(event) => setTopicFilter(event.currentTarget.value)}
          >
            <option value="">Toutes les thématiques</option>
            {topicOptions.map((value) => (
              <option value={value} key={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label className={styles["resourceFilter"]}>
          <span>Type</span>
          <select
            className={styles["formInput"]}
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.currentTarget.value)}
          >
            <option value="">Tous les types</option>
            {learningResourceTypes.map((type) => (
              <option value={type} key={type}>
                {learningResourceTypeLabels[type]}
              </option>
            ))}
          </select>
        </label>
      </section>
      {rows.length === 0 ? (
        <div className={styles["emptyState"]} role="status">
          {resources.length === 0
            ? "Votre bibliothèque est vide. Ajoutez votre premier cours ou lien pédagogique."
            : "Aucune ressource ne correspond à cette recherche."}
        </div>
      ) : (
        <div className={styles["learningResourceGrid"]}>
          {rows.map(({ resource, externalUrl }) => (
            <article className={styles["learningResourceCard"]} key={resource.id}>
              <div className={styles["learningResourceCardHeader"]}>
                <span className={styles["shortcutIcon"]}>
                  {resource.resource_type === "file" ? (
                    <FileText aria-hidden="true" />
                  ) : (
                    <BookOpen aria-hidden="true" />
                  )}
                </span>
                <span className={styles["statusBadge"]}>
                  {learningResourceTypeLabels[resource.resource_type]}
                </span>
              </div>
              <h2 className={styles["learningResourceTitle"]}>{resource.title}</h2>
              <p className={styles["learningResourceDate"]}>
                Ajoutée le{" "}
                {new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(
                  new Date(`${resource.added_on}T00:00:00`),
                )}
              </p>
              {resource.description ? (
                <p className={styles["learningResourceText"]}>{resource.description}</p>
              ) : null}
              <div className={styles["learningResourceTags"]}>
                {resource.module_name ? <span>Module : {resource.module_name}</span> : null}
                {resource.topic ? <span>Thématique : {resource.topic}</span> : null}
                {resource.skill ? <span>Compétence : {resource.skill}</span> : null}
              </div>
              {resource.personal_notes ? (
                <p className={styles["learningResourceNotes"]}>
                  <strong>Notes personnelles</strong>
                  <span>{resource.personal_notes}</span>
                </p>
              ) : null}
              <div className={styles["learningResourceActions"]}>
                {resource.resource_type === "file" ? (
                  resource.file_path ? (
                    <a
                      className={styles["secondaryButton"]}
                      href={`/api/admin/learning-resources/${resource.id}/file`}
                    >
                      <Download size={15} aria-hidden="true" />
                      Télécharger{resource.file_name ? ` · ${resource.file_name}` : ""}
                    </a>
                  ) : (
                    <span className={styles["formHelp"]}>Fichier manquant</span>
                  )
                ) : externalUrl ? (
                  <a
                    className={styles["secondaryButton"]}
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    Ouvrir le lien
                  </a>
                ) : (
                  <span className={styles["formHelp"]}>Lien invalide</span>
                )}
                <button
                  className={styles["secondaryButton"]}
                  type="button"
                  onClick={() => {
                    setFeedback(null);
                    setEditorResource(resource);
                  }}
                  disabled={pendingId === resource.id}
                >
                  Modifier
                </button>
                <button
                  className={styles["secondaryButton"]}
                  type="button"
                  onClick={() => void deleteResource(resource)}
                  disabled={pendingId === resource.id}
                >
                  <Trash2 size={15} aria-hidden="true" />
                  {pendingId === resource.id ? "Suppression…" : "Supprimer"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {rows.length > 0 && rows.length < resources.length ? (
        <p className={styles["managementDescription"]} role="status">
          {rows.length} résultat{rows.length === 1 ? "" : "s"} sur {resources.length}.
        </p>
      ) : null}
    </>
  );
}
