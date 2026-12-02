"use client";

import { getSupabasePublicConfig } from "./config";

type SignedUploadOptions = {
  bucket: string;
  path: string;
  token: string;
  file: File;
  contentType: string;
  onProgress?: (percentage: number) => void;
};

export function uploadWithSignedUrl({
  bucket,
  path,
  token,
  file,
  contentType,
  onProgress,
}: SignedUploadOptions) {
  const { url, publishableKey } = getSupabasePublicConfig();
  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const endpoint = new URL(
    `/storage/v1/object/upload/sign/${encodeURIComponent(bucket)}/${encodedPath}`,
    `${url.replace(/\/+$/, "")}/`,
  );
  endpoint.searchParams.set("token", token);

  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", endpoint.toString());
    request.setRequestHeader("apikey", publishableKey);
    request.setRequestHeader("Content-Type", contentType);
    request.setRequestHeader("cache-control", "max-age=3600");
    request.setRequestHeader("x-upsert", "false");
    request.timeout = 120_000;

    request.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    });

    request.addEventListener("load", () => {
      if (request.status >= 200 && request.status < 300) {
        onProgress?.(100);
        resolve();
        return;
      }
      if (request.status === 413) {
        reject(new Error("Le fichier dépasse la limite de 10 Mo."));
        return;
      }
      if (request.status === 401 || request.status === 403) {
        reject(new Error("Téléversement refusé. La demande signée ou la session a expiré."));
        return;
      }
      reject(new Error(`Le téléversement a échoué (HTTP ${request.status}). Réessayez.`));
    });
    request.addEventListener("error", () => {
      reject(new Error("Connexion à Supabase Storage impossible. Vérifiez votre réseau."));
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
