import { describe, expect, it } from "vitest";

import { isAllowedPrivateMediaRequest } from "@/lib/admin/private-media";

describe("private admin media URL policy", () => {
  it("allows only the expected private CV path", () => {
    expect(
      isAllowedPrivateMediaRequest({
        bucket: "coco-profile-files-private",
        path: "cvs/123e4567-e89b-42d3-a456-426614174000.pdf",
      }),
    ).toBe(true);
    expect(
      isAllowedPrivateMediaRequest({
        bucket: "coco-profile-files-private",
        path: "cvs/123e4567-e89b-42d3-a456-426614174000.txt",
      }),
    ).toBe(false);
  });

  it("allows project images under the project prefix and rejects traversal", () => {
    expect(
      isAllowedPrivateMediaRequest({
        bucket: "coco-project-images-private",
        path: "projects/project-123/123e4567-e89b-42d3-a456-426614174000.webp",
      }),
    ).toBe(true);
    expect(
      isAllowedPrivateMediaRequest({
        bucket: "coco-project-images-private",
        path: "projects/../../private.pdf",
      }),
    ).toBe(false);
  });
});
