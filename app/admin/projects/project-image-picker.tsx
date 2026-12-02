"use client";

import { ImagePlus, Plus, RefreshCw, Trash2 } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

import styles from "../admin.module.css";
import { getAdminProjectImageUrl } from "../../_lib/project-media";
import { getProjectImageFileError } from "./project-image-upload";

export type ProjectImageSelection = {
  id: string;
  src: string;
  file?: File;
  previewUrl?: string;
  progress?: number;
};

type ProjectImagePickerProps = {
  title: string;
  help: string;
  images: ProjectImageSelection[];
  maxImages: number;
  multiple: boolean;
  busy: boolean;
  onAdd: (files: File[]) => void;
  onReplace: (index: number, file: File) => void;
  onRemove: (index: number) => void;
};

const imageAccept = ".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp";

export function ProjectImagePicker({
  title,
  help,
  images,
  maxImages,
  multiple,
  busy,
  onAdd,
  onReplace,
  onRemove,
}: ProjectImagePickerProps) {
  const addInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const replaceIndexRef = useRef<number | null>(null);
  const [error, setError] = useState("");

  function readFiles(event: ChangeEvent<HTMLInputElement>, replacing: boolean) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;

    const validFiles: File[] = [];
    const messages: string[] = [];

    for (const file of replacing ? files.slice(0, 1) : files) {
      const fileError = getProjectImageFileError(file);
      if (fileError) messages.push(`${file.name} : ${fileError}`);
      else validFiles.push(file);
    }

    if (replacing) {
      const index = replaceIndexRef.current;
      replaceIndexRef.current = null;
      const file = validFiles[0];
      if (index !== null && file) onReplace(index, file);
    } else {
      const remaining = Math.max(0, maxImages - images.length);
      if (validFiles.length > remaining) {
        messages.push(
          `La limite est de ${maxImages} image${maxImages > 1 ? "s" : ""} pour cette zone.`,
        );
      }
      const filesToAdd = validFiles.slice(0, remaining);
      if (filesToAdd.length > 0) onAdd(filesToAdd);
    }

    setError(messages.join(" "));
  }

  return (
    <section className={`${styles["imagePicker"]} ${styles["formFieldFull"]}`}>
      <h3 className={styles["imagePickerTitle"]}>{title}</h3>
      <div className={styles["imagePickerGrid"]}>
        {images.map((image, index) => (
          <div className={styles["imagePickerTile"]} key={image.id}>
            <img
              src={getAdminProjectImageUrl(image.src)}
              alt={`Aperçu ${title.toLowerCase()} ${index + 1}`}
            />
            <div className={styles["imagePickerOverlay"]}>
              <span>{image.file ? "À téléverser" : "Enregistrée"}</span>
              {image.progress !== undefined ? (
                <progress
                  className={styles["imagePickerProgress"]}
                  max={100}
                  value={image.progress}
                  aria-label={`Téléversement de l’image ${index + 1}`}
                />
              ) : null}
              <div className={styles["imagePickerActions"]}>
                <button
                  className={styles["imagePickerActionButton"]}
                  type="button"
                  disabled={busy}
                  aria-label={`Remplacer ${title.toLowerCase()} ${index + 1}`}
                  onClick={() => {
                    replaceIndexRef.current = index;
                    replaceInputRef.current?.click();
                  }}
                >
                  <RefreshCw aria-hidden="true" />
                  Remplacer
                </button>
                <button
                  className={styles["imagePickerActionButton"]}
                  type="button"
                  disabled={busy}
                  aria-label={`Retirer ${title.toLowerCase()} ${index + 1}`}
                  onClick={() => onRemove(index)}
                >
                  <Trash2 aria-hidden="true" />
                  Retirer
                </button>
              </div>
            </div>
          </div>
        ))}

        {images.length < maxImages ? (
          <button
            className={styles["imagePickerAdd"]}
            type="button"
            disabled={busy}
            onClick={() => addInputRef.current?.click()}
          >
            <span className={styles["imagePickerAddIcons"]}>
              <ImagePlus aria-hidden="true" />
              <Plus aria-hidden="true" />
            </span>
            <span>{multiple ? "Ajouter des images" : "Choisir une image"}</span>
          </button>
        ) : null}
      </div>

      <input
        ref={addInputRef}
        className={styles["imagePickerFileInput"]}
        type="file"
        accept={imageAccept}
        multiple={multiple}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => readFiles(event, false)}
      />
      <input
        ref={replaceInputRef}
        className={styles["imagePickerFileInput"]}
        type="file"
        accept={imageAccept}
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => readFiles(event, true)}
      />

      <p className={styles["formHelp"]}>{help}</p>
      {error ? (
        <p className={styles["notice"]} role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
