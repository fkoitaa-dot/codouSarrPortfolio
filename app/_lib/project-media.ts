export const PROJECT_IMAGE_BUCKET = "coco-project-images-private";
export const LEGACY_PROJECT_IMAGE_BUCKET = "coco-project-images";
export const PROFILE_IMAGE_BUCKET = "coco-profile-images";
export const PROFILE_FILE_BUCKET = "coco-profile-files-private";

const projectImagePathPattern =
  /^projects\/[a-z0-9]+(?:-[a-z0-9]+)*\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:jpg|jpeg|png|webp)$/i;
const legacyProjectImageNamePattern = /^[a-z0-9][a-z0-9 ._'()-]{0,180}\.(?:jpg|jpeg|png|webp)$/i;
const profileCvPathPattern =
  /^cvs\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$/i;

export type ProjectImageReferences = {
  cover_image: string | null;
  gallery: string[] | null;
  source_details: unknown;
};

export function isProjectImagePath(value: string) {
  return projectImagePathPattern.test(value);
}

function getPublicBucketObjectPath(value: string, bucket: string) {
  let pathname: string;
  try {
    pathname = new URL(value).pathname;
  } catch {
    return null;
  }

  const marker = `/storage/v1/object/public/${bucket}/`;
  const markerIndex = pathname.indexOf(marker);
  if (markerIndex < 0) return null;

  try {
    const path = pathname
      .slice(markerIndex + marker.length)
      .split("/")
      .map((segment) => decodeURIComponent(segment))
      .join("/");
    return isProjectImagePath(path) ? path : null;
  } catch {
    return null;
  }
}

export function getLegacyProjectImageStoragePath(value: string | null | undefined) {
  return value ? getPublicBucketObjectPath(value, LEGACY_PROJECT_IMAGE_BUCKET) : null;
}

export function getProjectImageStoragePath(value: string | null | undefined) {
  if (!value) return null;
  if (isProjectImagePath(value)) return value;
  return getLegacyProjectImageStoragePath(value);
}

export function getLegacyProjectImageName(value: string | null | undefined) {
  if (!value) return null;

  let pathname = value;
  if (!pathname.startsWith("/")) {
    try {
      pathname = new URL(value).pathname;
    } catch {
      return null;
    }
  }
  if (!pathname.startsWith("/images/")) return null;

  try {
    const name = decodeURIComponent(pathname.slice("/images/".length));
    return legacyProjectImageNamePattern.test(name) ? name : null;
  } catch {
    return null;
  }
}

function getProjectImageReferences(project: ProjectImageReferences) {
  const references = [project.cover_image, ...(project.gallery ?? [])];
  const details = project.source_details;
  if (typeof details === "object" && details !== null && !Array.isArray(details)) {
    const record = details as Record<string, unknown>;
    if (typeof record["image"] === "string") references.push(record["image"]);
    const detailGallery = record["gallery"];
    if (Array.isArray(detailGallery)) {
      for (const item of detailGallery) {
        if (
          typeof item === "object" &&
          item !== null &&
          "src" in item &&
          typeof item.src === "string"
        ) {
          references.push(item.src);
        }
      }
    }
  }
  return references;
}

export function isProjectImageReferenced(
  project: ProjectImageReferences,
  requestedPath: string,
  source: "private" | "legacy",
) {
  return getProjectImageReferences(project).some((reference) =>
    source === "legacy"
      ? getLegacyProjectImageStoragePath(reference) === requestedPath
      : reference === requestedPath,
  );
}

export function isLegacyProjectImageReferenced(
  project: ProjectImageReferences,
  requestedName: string,
) {
  return getProjectImageReferences(project).some(
    (reference) => getLegacyProjectImageName(reference) === requestedName,
  );
}

export function getPublicProjectImageUrl(projectSlug: string, value: string) {
  if (value.toLowerCase() === "/images/photoprofile.png") return value;

  if (isProjectImagePath(value)) {
    const encodedPath = value.split("/").map(encodeURIComponent).join("/");
    return `/api/project-images/${encodedPath}?project=${encodeURIComponent(projectSlug)}`;
  }

  const legacyStoragePath = getLegacyProjectImageStoragePath(value);
  if (legacyStoragePath) {
    const encodedPath = legacyStoragePath.split("/").map(encodeURIComponent).join("/");
    return `/api/project-images/${encodedPath}?project=${encodeURIComponent(projectSlug)}&source=legacy`;
  }

  const legacyName = getLegacyProjectImageName(value);
  if (legacyName) {
    return `/api/project-images/legacy/${encodeURIComponent(legacyName)}?project=${encodeURIComponent(projectSlug)}`;
  }

  return value;
}

export function getAdminProjectImageUrl(value: string) {
  if (isProjectImagePath(value)) {
    const encodedPath = value.split("/").map(encodeURIComponent).join("/");
    return `/api/admin/project-images/${encodedPath}`;
  }

  const legacyStoragePath = getLegacyProjectImageStoragePath(value);
  if (legacyStoragePath) {
    const encodedPath = legacyStoragePath.split("/").map(encodeURIComponent).join("/");
    return `/api/admin/project-images/${encodedPath}?source=legacy`;
  }

  const legacyName = getLegacyProjectImageName(value);
  if (legacyName) {
    return `/api/admin/project-images/legacy/${encodeURIComponent(legacyName)}`;
  }

  return value;
}

export function isProfileCvPath(value: string) {
  return profileCvPathPattern.test(value);
}
