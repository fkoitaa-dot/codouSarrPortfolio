"use client";

import { createSupabaseBrowserClient } from "../../_lib/supabase/browser";
import {
  PROFILE_FILE_BUCKET,
  PROFILE_IMAGE_BUCKET,
  PROJECT_IMAGE_BUCKET,
} from "../../_lib/project-media";
import { getSupabasePublicConfig } from "../../_lib/supabase/config";

export { PROFILE_FILE_BUCKET, PROJECT_IMAGE_BUCKET };
export const MAX_PROJECT_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_PROFILE_CV_BYTES = 10 * 1024 * 1024;

type ProjectImageFileInfo = Pick<File, "name" | "size" | "type">;

const imageMimeTypes: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

function getFileExtension(fileName: string) {
  return fileName.split(".").at(-1)?.toLowerCase() ?? "";
}

export function getProjectImageFileError(file: ProjectImageFileInfo) {
  if (file.size === 0) return "Ce fichier est vide.";
  if (file.size > MAX_PROJECT_IMAGE_BYTES) {
    return "Fichier trop volumineux. La limite est de 10 Mo par image.";
  }

  const expectedMimeType = imageMimeTypes[getFileExtension(file.name)];
  if (!expectedMimeType) {
    return "Format non accepté. Choisissez une image JPG, JPEG, PNG ou WEBP.";
  }
  if (file.type && file.type !== expectedMimeType) {
    return "Le format du fichier ne correspond pas à son extension.";
  }

  return null;
}

function storageErrorMessage(status: number, responseText: string, label: string) {
  let detail = "";

  try {
    const parsed: unknown = JSON.parse(responseText);
    if (typeof parsed === "object" && parsed !== null) {
      const body = parsed as Record<string, unknown>;
      const message = body["message"] ?? body["error"];
      if (typeof message === "string") detail = message;
    }
  } catch {
    detail = responseText.trim();
  }

  const normalizedDetail = detail.toLowerCase();
  if (status === 404 && normalizedDetail.includes("bucket")) {
    return `Le stockage ${label} n’est pas configuré dans Supabase.`;
  }
  if (status === 413 || normalizedDetail.includes("too large")) {
    return `Fichier trop volumineux. La limite est de 10 Mo ${label === "des images de projet" ? "par image" : "par fichier"}.`;
  }
  if (status === 401 || status === 403 || normalizedDetail.includes("row-level security")) {
    return "Téléversement refusé. Vérifiez votre session administrateur et la politique d’upload Storage.";
  }
  if (detail) return `Supabase Storage a refusé le fichier : ${detail}`;
  return `Le téléversement a échoué (HTTP ${status}). Réessayez.`;
}

async function uploadToBucket(
  file: File,
  bucket: string,
  path: string,
  contentType: string,
  label: string,
  publicUrl: boolean,
  onProgress: (percentage: number) => void,
): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError) {
    console.error("Unable to read the current admin session before image upload.", sessionError);
    throw new Error("La session administrateur n’a pas pu être vérifiée. Reconnectez-vous.");
  }
  if (!session?.access_token) {
    throw new Error("Votre session administrateur a expiré. Reconnectez-vous puis réessayez.");
  }

  const { url, publishableKey } = getSupabasePublicConfig();
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const endpoint = `${url.replace(/\/+$/, "")}/storage/v1/object/${bucket}/${encodedPath}`;

  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", endpoint);
    request.setRequestHeader("apikey", publishableKey);
    request.setRequestHeader("Authorization", `Bearer ${session.access_token}`);
    request.setRequestHeader("Content-Type", contentType);
    request.setRequestHeader("cache-control", "max-age=3600");
    request.setRequestHeader("x-upsert", "false");
    request.timeout = 120_000;

    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    });

    request.addEventListener("load", () => {
      if (request.status < 200 || request.status >= 300) {
        reject(new Error(storageErrorMessage(request.status, request.responseText, label)));
        return;
      }

      if (publicUrl) {
        const { data } = supabase.storage.from(bucket).getPublicUrl(path);
        resolve(data.publicUrl);
      } else {
        resolve(path);
      }
    });
    request.addEventListener("error", () => {
      reject(
        new Error("Connexion à Supabase Storage impossible. Vérifiez votre réseau puis réessayez."),
      );
    });
    request.addEventListener("timeout", () => {
      reject(new Error("Le téléversement a dépassé le délai autorisé. Réessayez."));
    });
    request.addEventListener("abort", () => {
      reject(new Error("Le téléversement a été interrompu."));
    });

    request.send(file);
  });
}

async function uploadImage(
  file: File,
  bucket: string,
  path: string,
  publicUrl: boolean,
  onProgress: (percentage: number) => void,
): Promise<string> {
  const fileError = getProjectImageFileError(file);
  if (fileError) throw new Error(fileError);

  const extension = getFileExtension(file.name);
  const contentType = imageMimeTypes[extension];
  if (!contentType) throw new Error("Format d’image non pris en charge.");
  return uploadToBucket(
    file,
    bucket,
    path,
    contentType,
    "des images de projet",
    publicUrl,
    onProgress,
  );
}

export function getProfileCvFileError(file: ProjectImageFileInfo) {
  if (file.size === 0) return "Ce fichier est vide.";
  if (file.size > MAX_PROFILE_CV_BYTES) {
    return "Fichier trop volumineux. La limite est de 10 Mo par fichier.";
  }
  if (getFileExtension(file.name) !== "pdf" || (file.type && file.type !== "application/pdf")) {
    return "Format non accepté. Choisissez un fichier PDF.";
  }
  return null;
}

export async function uploadProjectImage(
  file: File,
  projectSlug: string,
  onProgress: (percentage: number) => void,
): Promise<string> {
  const slug = projectSlug.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("Saisissez un identifiant de projet valide avant le téléversement.");
  }

  const extension = getFileExtension(file.name);
  return uploadImage(
    file,
    PROJECT_IMAGE_BUCKET,
    `projects/${slug}/${crypto.randomUUID()}.${extension}`,
    false,
    onProgress,
  );
}

export async function uploadProfileImage(
  file: File,
  onProgress: (percentage: number) => void,
): Promise<string> {
  const extension = getFileExtension(file.name);
  return uploadImage(
    file,
    PROFILE_IMAGE_BUCKET,
    `profiles/${crypto.randomUUID()}.${extension}`,
    true,
    onProgress,
  );
}

export async function uploadProfileCv(
  file: File,
  onProgress: (percentage: number) => void,
): Promise<string> {
  const fileError = getProfileCvFileError(file);
  if (fileError) throw new Error(fileError);

  return uploadToBucket(
    file,
    PROFILE_FILE_BUCKET,
    `cvs/${crypto.randomUUID()}.pdf`,
    "application/pdf",
    "du CV",
    false,
    onProgress,
  );
}
