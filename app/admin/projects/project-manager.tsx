"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent } from "react";

import { AdminRecordTable } from "../components/admin-record-table";
import styles from "../admin.module.css";
import { isProtectedProjectSlug } from "../../_lib/protected-projects";
import { ProjectImagePicker, type ProjectImageSelection } from "./project-image-picker";
import { uploadProjectImage } from "./project-image-upload";
import { deleteProjectAction, saveProjectAction, setProjectPublication } from "./actions";

export type AdminProject = {
  id: string;
  title: string;
  slug: string;
  category: string | null;
  short_description: string | null;
  description: string | null;
  context: string | null;
  target_audience: string | null;
  cover_image: string | null;
  gallery: string[];
  published: boolean;
  sort_order: number;
  english: {
    title: string;
    category: string;
    short_description: string;
    description: string;
    context: string;
    target_audience: string;
  };
};

type ActionResult = Awaited<ReturnType<typeof saveProjectAction>>;

function ProjectEditor({
  project,
  onCancel,
  onSaved,
}: {
  project: AdminProject | null;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [coverImage, setCoverImage] = useState<ProjectImageSelection | null>(() =>
    project?.cover_image ? { id: "cover-image", src: project.cover_image } : null,
  );
  const [galleryImages, setGalleryImages] = useState<ProjectImageSelection[]>(() =>
    (project?.gallery ?? []).map((src, index) => ({ id: `gallery-${index}-${src}`, src })),
  );
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    current: number;
    total: number;
    percentage: number;
  } | null>(null);
  const imagePreviewUrls = useRef(new Set<string>());

  useEffect(
    () => () => {
      for (const previewUrl of imagePreviewUrls.current) URL.revokeObjectURL(previewUrl);
    },
    [],
  );

  function createImageSelection(file: File): ProjectImageSelection {
    const previewUrl = URL.createObjectURL(file);
    imagePreviewUrls.current.add(previewUrl);
    return { id: crypto.randomUUID(), src: previewUrl, file, previewUrl };
  }

  function releasePreview(image: ProjectImageSelection | undefined) {
    if (!image?.previewUrl) return;
    URL.revokeObjectURL(image.previewUrl);
    imagePreviewUrls.current.delete(image.previewUrl);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const formData = new FormData(event.currentTarget);
    const slug = String(formData.get("slug") ?? "");
    const uploadCount =
      Number(Boolean(coverImage?.file)) + galleryImages.filter((image) => image.file).length;

    startTransition(async () => {
      setUploading(uploadCount > 0);
      try {
        let resolvedCover = coverImage;
        let completedUploads = 0;

        if (coverImage?.file) {
          const imageToUpload = coverImage;
          const file = imageToUpload.file;
          if (!file) throw new Error("Sélectionnez une image de couverture valide.");
          const storagePath = await uploadProjectImage(file, slug, (percentage) => {
            setCoverImage((current) =>
              current?.id === imageToUpload.id ? { ...current, progress: percentage } : current,
            );
            setUploadProgress({ current: completedUploads + 1, total: uploadCount, percentage });
          });
          releasePreview(imageToUpload);
          resolvedCover = { id: imageToUpload.id, src: storagePath };
          setCoverImage(resolvedCover);
          completedUploads += 1;
        }

        const resolvedGallery: ProjectImageSelection[] = [];
        for (const image of galleryImages) {
          if (!image.file) {
            resolvedGallery.push(image);
            continue;
          }

          const imageToUpload = image;
          const file = imageToUpload.file;
          if (!file) throw new Error("Sélectionnez une image de galerie valide.");
          const storagePath = await uploadProjectImage(file, slug, (percentage) => {
            setGalleryImages((current) =>
              current.map((item) =>
                item.id === imageToUpload.id ? { ...item, progress: percentage } : item,
              ),
            );
            setUploadProgress({ current: completedUploads + 1, total: uploadCount, percentage });
          });
          releasePreview(imageToUpload);
          const uploadedImage = { id: imageToUpload.id, src: storagePath };
          setGalleryImages((current) =>
            current.map((item) => (item.id === uploadedImage.id ? uploadedImage : item)),
          );
          resolvedGallery.push(uploadedImage);
          completedUploads += 1;
        }

        formData.set("cover_image", resolvedCover?.src ?? "");
        formData.set("gallery", resolvedGallery.map((image) => image.src).join("\n"));
        const actionResult = await saveProjectAction(formData);
        setResult(actionResult);

        if (actionResult.status === "success") {
          router.refresh();
          onSaved();
        }
      } catch (error) {
        console.error("Unexpected error saving a portfolio project.", error);
        setResult({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Le projet n’a pas pu être enregistré. Réessayez.",
        });
      } finally {
        setCoverImage((current) => {
          if (!current || current.progress === undefined) return current;
          const next = { ...current };
          delete next.progress;
          return next;
        });
        setGalleryImages((current) =>
          current.map((image) => {
            if (image.progress === undefined) return image;
            const next = { ...image };
            delete next.progress;
            return next;
          }),
        );
        setUploading(false);
        setUploadProgress(null);
      }
    });
  }

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>{project ? "Modifier un projet" : "Nouveau projet"}</h2>
      <input type="hidden" name="id" value={project?.id ?? ""} />

      <div className={styles["formGrid"]}>
        <label className={styles["formField"]}>
          <span>Titre — français *</span>
          <input
            className={styles["formInput"]}
            name="title"
            required
            maxLength={160}
            defaultValue={project?.title ?? ""}
          />
        </label>

        <label className={styles["formField"]}>
          <span>Identifiant URL *</span>
          <input
            className={styles["formInput"]}
            name="slug"
            required
            maxLength={120}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            placeholder="mon-projet"
            defaultValue={project?.slug ?? ""}
          />
        </label>

        <label className={styles["formField"]}>
          <span>Catégorie — français</span>
          <input
            className={styles["formInput"]}
            name="category"
            maxLength={120}
            defaultValue={project?.category ?? ""}
          />
        </label>

        <label className={styles["formField"]}>
          <span>Ordre d’affichage</span>
          <input
            className={styles["formInput"]}
            name="sort_order"
            type="number"
            min="0"
            max="100000"
            step="1"
            defaultValue={project?.sort_order ?? 0}
          />
        </label>

        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description courte — français</span>
          <textarea
            className={styles["formTextarea"]}
            name="short_description"
            maxLength={1000}
            rows={3}
            defaultValue={project?.short_description ?? ""}
          />
        </label>

        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Description détaillée — français</span>
          <textarea
            className={styles["formTextarea"]}
            name="description"
            maxLength={20000}
            rows={6}
            defaultValue={project?.description ?? ""}
          />
        </label>

        <label className={styles["formField"]}>
          <span>Contexte — français</span>
          <textarea
            className={styles["formTextarea"]}
            name="context"
            maxLength={2000}
            rows={3}
            defaultValue={project?.context ?? ""}
          />
        </label>

        <label className={styles["formField"]}>
          <span>Public visé — français</span>
          <textarea
            className={styles["formTextarea"]}
            name="target_audience"
            maxLength={2000}
            rows={3}
            defaultValue={project?.target_audience ?? ""}
          />
        </label>

        <h3 className={`${styles["sectionHeading"]} ${styles["formFieldFull"]}`}>
          English content (optional)
        </h3>
        <label className={styles["formField"]}>
          <span>Title — English</span>
          <input
            className={styles["formInput"]}
            name="title_en"
            maxLength={160}
            defaultValue={project?.english.title ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Category — English</span>
          <input
            className={styles["formInput"]}
            name="category_en"
            maxLength={120}
            defaultValue={project?.english.category ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Short description — English</span>
          <textarea
            className={styles["formTextarea"]}
            name="short_description_en"
            maxLength={1000}
            rows={3}
            defaultValue={project?.english.short_description ?? ""}
          />
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Detailed description — English</span>
          <textarea
            className={styles["formTextarea"]}
            name="description_en"
            maxLength={20000}
            rows={6}
            defaultValue={project?.english.description ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Context — English</span>
          <textarea
            className={styles["formTextarea"]}
            name="context_en"
            maxLength={2000}
            rows={3}
            defaultValue={project?.english.context ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Target audience — English</span>
          <textarea
            className={styles["formTextarea"]}
            name="target_audience_en"
            maxLength={2000}
            rows={3}
            defaultValue={project?.english.target_audience ?? ""}
          />
        </label>

        <ProjectImagePicker
          title="Image de couverture"
          help="JPG, JPEG, PNG ou WEBP — 10 Mo maximum. Les images retirées du formulaire ne sont pas supprimées du stockage."
          images={coverImage ? [coverImage] : []}
          maxImages={1}
          multiple={false}
          busy={pending || uploading}
          onAdd={(files) => {
            const file = files[0];
            if (!file) return;
            releasePreview(coverImage ?? undefined);
            setCoverImage(createImageSelection(file));
          }}
          onReplace={(_index, file) => {
            releasePreview(coverImage ?? undefined);
            setCoverImage(createImageSelection(file));
          }}
          onRemove={() => {
            releasePreview(coverImage ?? undefined);
            setCoverImage(null);
          }}
        />

        <ProjectImagePicker
          title="Galerie du projet"
          help="Ajoutez jusqu’à 50 images. L’ordre affiché sera conservé. Le schéma actuel ne stocke pas les légendes ni les textes alternatifs."
          images={galleryImages}
          maxImages={50}
          multiple
          busy={pending || uploading}
          onAdd={(files) => {
            setGalleryImages((current) => [...current, ...files.map(createImageSelection)]);
          }}
          onReplace={(index, file) => {
            const currentImage = galleryImages[index];
            releasePreview(currentImage);
            const replacement = createImageSelection(file);
            setGalleryImages((current) =>
              current.map((image, imageIndex) => (imageIndex === index ? replacement : image)),
            );
          }}
          onRemove={(index) => {
            releasePreview(galleryImages[index]);
            setGalleryImages((current) =>
              current.filter((_image, imageIndex) => imageIndex !== index),
            );
          }}
        />

        {uploadProgress ? (
          <p className={`${styles["formHelp"]} ${styles["formFieldFull"]}`} role="status">
            Téléversement de l’image {uploadProgress.current} sur {uploadProgress.total} :{" "}
            {uploadProgress.percentage} %
          </p>
        ) : null}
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
        <button className={styles["primaryButton"]} type="submit" disabled={pending || uploading}>
          {uploading ? "Téléversement..." : pending ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button className={styles["secondaryButton"]} type="button" onClick={onCancel}>
          Annuler
        </button>
      </div>
    </form>
  );
}

function ProjectPublicationButton({ project }: { project: AdminProject }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Awaited<ReturnType<typeof setProjectPublication>> | null>(
    null,
  );

  function togglePublication() {
    setResult(null);
    startTransition(async () => {
      try {
        const actionResult = await setProjectPublication(project.id, !project.published);
        setResult(actionResult);

        if (actionResult.status === "success") {
          router.refresh();
        }
      } catch (error) {
        console.error("Unexpected error changing project publication status.", error);
        setResult({
          status: "error",
          message: "La publication n’a pas pu être modifiée. Réessayez.",
        });
      }
    });
  }

  return (
    <div className={styles["publicationControl"]}>
      <span
        className={`${styles["statusBadge"]}${project.published ? ` ${styles["statusPublished"]}` : ""}`}
      >
        {project.published ? "Publié" : "Brouillon"}
      </span>
      <button
        className={styles["secondaryButton"]}
        type="button"
        onClick={togglePublication}
        disabled={pending}
        aria-label={`${project.published ? "Dépublier" : "Publier"} ${project.title}`}
      >
        {pending ? "..." : project.published ? "Dépublier" : "Publier"}
      </button>
      {result ? (
        <span
          className={styles["actionFeedback"]}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
        </span>
      ) : null}
    </div>
  );
}

function ProjectDeleteButton({
  project,
  onDeleted,
}: {
  project: AdminProject;
  onDeleted: (message: string) => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<Awaited<ReturnType<typeof deleteProjectAction>> | null>(
    null,
  );

  function deleteProject() {
    const confirmed = window.confirm(
      `Supprimer le projet « ${project.title} » ? Cette action est irréversible. Les fichiers image resteront dans Supabase Storage.`,
    );
    if (!confirmed) return;

    setResult(null);
    startTransition(async () => {
      try {
        const actionResult = await deleteProjectAction(project.id);
        setResult(actionResult);
        if (actionResult.status === "success") {
          onDeleted(actionResult.message);
          router.refresh();
        }
      } catch (error) {
        console.error("Unexpected error deleting a portfolio project.", error);
        setResult({
          status: "error",
          message: "Le projet n’a pas pu être supprimé. Réessayez.",
        });
      }
    });
  }

  return (
    <div>
      <button
        className={styles["secondaryButton"]}
        type="button"
        disabled={pending}
        onClick={deleteProject}
      >
        {pending ? "Suppression..." : "Supprimer"}
      </button>
      {result ? (
        <span
          className={styles["actionFeedback"]}
          role={result.status === "error" ? "alert" : "status"}
        >
          {result.message}
        </span>
      ) : null}
    </div>
  );
}

export function ProjectManager({ projects }: { projects: AdminProject[] }) {
  const [editorProject, setEditorProject] = useState<AdminProject | null | undefined>(undefined);
  const [feedback, setFeedback] = useState("");

  const rows = projects.map((project) => ({
    id: project.id,
    cells: [
      <span className={styles["tableCellPrimary"]} key="title">
        {project.title}
      </span>,
      <span className={styles["tableCellMuted"]} key="slug">
        {project.slug}
      </span>,
      <span className={styles["tableCellMuted"]} key="category">
        {project.category || "—"}
      </span>,
      <span className={styles["tableCellMuted"]} key="description">
        {project.short_description || "—"}
      </span>,
      <ProjectPublicationButton key="publication" project={project} />,
      <button
        className={styles["secondaryButton"]}
        key="edit"
        type="button"
        onClick={() => {
          setFeedback("");
          setEditorProject(project);
        }}
      >
        Modifier
      </button>,
      ...(isProtectedProjectSlug(project.slug)
        ? [
            <span className={styles["tableCellMuted"]} key="delete-protected">
              Projet protégé
            </span>,
          ]
        : [<ProjectDeleteButton key="delete" project={project} onDeleted={setFeedback} />]),
    ],
  }));

  return (
    <>
      <p className={styles["notice"]} role="status">
        Les textes français et anglais des projets sont enregistrés séparément dans les détails du
        projet. Les légendes bilingues et les textes alternatifs ne sont pas gérés ici. Les images
        de couverture et de galerie sont téléversées dans Supabase Storage.
      </p>

      <div className={styles["managementHeader"]}>
        <p className={styles["managementDescription"]}>
          {projects.length} projet{projects.length === 1 ? "" : "s"} enregistré
          {projects.length === 1 ? "" : "s"}
        </p>
        <button
          className={styles["primaryButton"]}
          type="button"
          onClick={() => {
            setFeedback("");
            setEditorProject(null);
          }}
        >
          Ajouter un projet
        </button>
        <Link className={styles["secondaryButton"]} href="/admin/projects/import-preview">
          Prévisualiser le transfert
        </Link>
      </div>

      {feedback ? (
        <p className={styles["formSuccess"]} role="status">
          {feedback}
        </p>
      ) : null}

      {editorProject !== undefined ? (
        <ProjectEditor
          key={editorProject?.id ?? "new-project"}
          project={editorProject}
          onCancel={() => setEditorProject(undefined)}
          onSaved={() => {
            setEditorProject(undefined);
            setFeedback("Projet enregistré.");
          }}
        />
      ) : null}

      <AdminRecordTable
        columns={[
          "Projet",
          "Identifiant",
          "Catégorie",
          "Description",
          "Publication",
          "Action",
          "Suppression",
        ]}
        rows={rows}
        emptyMessage="Aucun projet enregistré."
      />
    </>
  );
}
