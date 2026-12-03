import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const privateMediaRequestSchema = z.object({
  accessToken: z.string().min(1).max(8192),
  bucket: z.enum(["coco-profile-files-private", "coco-project-images-private"]),
  path: z.string().min(1).max(512),
});

export type PrivateMediaRequest = z.infer<typeof privateMediaRequestSchema>;

export function isAllowedPrivateMediaRequest(
  request: Pick<PrivateMediaRequest, "bucket" | "path">,
) {
  if (request.bucket === "coco-profile-files-private") {
    return /^cvs\/[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$/i.test(
      request.path,
    );
  }

  return /^projects\/[a-zA-Z0-9_-]+\/[a-zA-Z0-9_.-]+\.(?:jpg|jpeg|png|webp)$/i.test(request.path);
}

export const createPrivateAdminMediaUrl = createServerFn({ method: "POST" })
  .validator((input) => privateMediaRequestSchema.parse(input))
  .handler(async ({ data }) => {
    if (!isAllowedPrivateMediaRequest(data)) {
      throw new Error("Chemin de fichier privé non autorisé.");
    }

    const { createPrivateAdminMediaUrlOnServer } = await import("./private-media.server");
    return createPrivateAdminMediaUrlOnServer(data);
  });
