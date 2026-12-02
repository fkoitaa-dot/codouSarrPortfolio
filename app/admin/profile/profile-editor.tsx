"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type FormEvent } from "react";

import {
  getProfileCvFileError,
  getProjectImageFileError,
  uploadProfileCv,
  uploadProfileImage,
} from "../projects/project-image-upload";
import { isProfileCvPath } from "../../_lib/project-media";
import styles from "../admin.module.css";
import { saveProfileAction } from "../actions";

type AdminProfile = {
  id: string;
  full_name: string;
  role: string | null;
  bio: string | null;
  email: string | null;
  whatsapp: string | null;
  avatar_url: string | null;
  professional_status: "employed" | "intern" | "available" | "freelance" | null;
  show_professional_status: boolean;
};

type AdminPrivateProfile = {
  location: string | null;
  cv_url: string | null;
};

type ActionResult = Awaited<ReturnType<typeof saveProfileAction>>;

export function ProfileEditor({
  profile,
  privateProfile,
}: {
  profile: AdminProfile | null;
  privateProfile: AdminPrivateProfile;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarError, setAvatarError] = useState("");
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [cvUrl, setCvUrl] = useState(privateProfile.cv_url ?? "");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState("");
  const [cvUploadProgress, setCvUploadProgress] = useState<number | null>(null);

  useEffect(() => {
    if (!avatarPreview) return;
    return () => URL.revokeObjectURL(avatarPreview);
  }, [avatarPreview]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResult(null);
    const formData = new FormData(event.currentTarget);

    startTransition(async () => {
      try {
        let nextAvatarUrl = avatarUrl;
        let nextCvUrl = cvUrl;
        if (avatarFile) {
          setUploadProgress(0);
          nextAvatarUrl = await uploadProfileImage(avatarFile, setUploadProgress);
          setAvatarUrl(nextAvatarUrl);
          setAvatarFile(null);
          setAvatarPreview(null);
        }
        if (cvFile) {
          setCvUploadProgress(0);
          nextCvUrl = await uploadProfileCv(cvFile, setCvUploadProgress);
          setCvUrl(nextCvUrl);
          setCvFile(null);
        }
        formData.set("avatar_url", nextAvatarUrl);
        formData.set("cv_url", nextCvUrl);
        const actionResult = await saveProfileAction(formData);
        setResult(actionResult);
        if (actionResult.status === "success") router.refresh();
      } catch (error) {
        console.error("Unexpected error saving the public profile.", error);
        setResult({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Le profil n’a pas pu être enregistré. Réessayez.",
        });
      } finally {
        setUploadProgress(null);
        setCvUploadProgress(null);
      }
    });
  }

  return (
    <form className={styles["formPanel"]} onSubmit={handleSubmit}>
      <h2 className={styles["formTitle"]}>
        {profile ? "Modifier les informations publiques" : "Créer le profil public"}
      </h2>
      <input type="hidden" name="id" value={profile?.id ?? ""} />
      <div className={styles["formGrid"]}>
        <div className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Statut professionnel</span>
          <select
            className={styles["formInput"]}
            name="professional_status"
            defaultValue={profile?.professional_status ?? ""}
            disabled={pending}
          >
            <option value="">Aucun statut</option>
            <option value="employed">En poste</option>
            <option value="intern">En stage</option>
            <option value="available">Disponible</option>
            <option value="freelance">Disponible en freelance</option>
          </select>
          <label className={styles["formField"]}>
            <span>Affichage du badge</span>
            <select
              className={styles["formInput"]}
              name="show_professional_status"
              defaultValue={profile?.show_professional_status === false ? "false" : "true"}
              disabled={pending}
            >
              <option value="true">Afficher le badge sur le portfolio public</option>
              <option value="false">Masquer le badge sur le portfolio public</option>
            </select>
          </label>
        </div>
        <label className={styles["formField"]}>
          <span>Nom affiché *</span>
          <input
            className={styles["formInput"]}
            name="full_name"
            required
            maxLength={160}
            defaultValue={profile?.full_name ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Fonction ou titre</span>
          <input
            className={styles["formInput"]}
            name="role"
            maxLength={240}
            defaultValue={profile?.role ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>E-mail public</span>
          <input
            className={styles["formInput"]}
            name="email"
            type="email"
            defaultValue={profile?.email ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Numéro WhatsApp public</span>
          <input
            className={styles["formInput"]}
            name="whatsapp"
            type="tel"
            maxLength={40}
            defaultValue={profile?.whatsapp ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Photo (chemin local ou URL HTTPS)</span>
          <input
            className={styles["formInput"]}
            name="avatar_url"
            maxLength={2048}
            placeholder="/images/portrait.png"
            value={avatarUrl}
            onChange={(event) => {
              setAvatarUrl(event.currentTarget.value);
              setAvatarFile(null);
              setAvatarPreview(null);
            }}
          />
        </label>
        <label className={styles["formField"]}>
          <span>Téléverser une nouvelle photo</span>
          <input
            className={styles["formInput"]}
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            disabled={pending}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0] ?? null;
              event.currentTarget.value = "";
              setAvatarError("");
              setAvatarFile(null);
              setAvatarPreview(null);
              if (!file) return;
              const fileError = getProjectImageFileError(file);
              if (fileError) {
                setAvatarError(fileError);
                return;
              }
              setAvatarFile(file);
              setAvatarPreview(URL.createObjectURL(file));
            }}
          />
          {avatarError ? (
            <span className={styles["notice"]} role="alert">
              {avatarError}
            </span>
          ) : null}
          {avatarPreview || avatarUrl ? (
            <div className={styles["imagePickerTile"]}>
              <img
                src={avatarPreview ?? avatarUrl}
                alt={avatarPreview ? "Aperçu de la photo de profil" : "Photo de profil actuelle"}
              />
            </div>
          ) : null}
          {uploadProgress !== null ? (
            <span className={styles["formHelp"]} role="status">
              Téléversement : {uploadProgress} %
            </span>
          ) : null}
        </label>
        <label className={styles["formField"]}>
          <span>Lieu privé</span>
          <input
            className={styles["formInput"]}
            name="location"
            maxLength={200}
            defaultValue={privateProfile.location ?? ""}
          />
        </label>
        <label className={styles["formField"]}>
          <span>CV actuellement enregistré</span>
          {isProfileCvPath(cvUrl) ? (
            <a href="/api/admin/profile/cv" target="_blank" rel="noopener noreferrer">
              Voir le CV actuel
            </a>
          ) : cvUrl ? (
            <span className={styles["notice"]} role="status">
              Ce CV utilise un ancien lien et n’est pas diffusé. Téléversez un PDF pour le placer
              dans le stockage privé.
            </span>
          ) : (
            <span className={styles["formHelp"]}>Aucun CV n’est actuellement enregistré.</span>
          )}
          <input type="hidden" name="cv_url" value={cvUrl} />
          {cvUrl ? (
            <button
              className={styles["secondaryButton"]}
              type="button"
              disabled={pending}
              onClick={() => {
                setCvUrl("");
                setCvFile(null);
              }}
            >
              Retirer la référence au CV
            </button>
          ) : null}
          <span className={styles["formHelp"]}>
            Le CV est conservé dans un stockage privé et consultable depuis un lien temporaire.
          </span>
          <span className={styles["formHelp"]}>Remplacer le CV depuis votre ordinateur</span>
          <input
            className={styles["formInput"]}
            type="file"
            accept=".pdf,application/pdf"
            disabled={pending}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0] ?? null;
              event.currentTarget.value = "";
              setCvError("");
              setCvFile(null);
              if (!file) return;
              const fileError = getProfileCvFileError(file);
              if (fileError) {
                setCvError(fileError);
                return;
              }
              setCvFile(file);
            }}
          />
          {cvFile ? (
            <span className={styles["formHelp"]} role="status">
              Fichier sélectionné : {cvFile.name}
            </span>
          ) : null}
          {cvError ? (
            <span className={styles["notice"]} role="alert">
              {cvError}
            </span>
          ) : null}
          {cvUploadProgress !== null ? (
            <span className={styles["formHelp"]} role="status">
              Téléversement du CV : {cvUploadProgress} %
            </span>
          ) : null}
        </label>
        <label className={`${styles["formField"]} ${styles["formFieldFull"]}`}>
          <span>Présentation</span>
          <textarea
            className={styles["formTextarea"]}
            name="bio"
            maxLength={5000}
            rows={5}
            defaultValue={profile?.bio ?? ""}
          />
          <span className={styles["formHelp"]}>
            La présentation est enregistrée dans sa langue de saisie. Aucune traduction n’est créée
            automatiquement.
          </span>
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
          {pending
            ? uploadProgress !== null || cvUploadProgress !== null
              ? "Téléversement..."
              : "Enregistrement..."
            : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
