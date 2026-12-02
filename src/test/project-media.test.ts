import { describe, expect, it } from "vitest";

import {
  getAdminProjectImageUrl,
  isLegacyProjectImageReferenced,
  getProjectImageStoragePath,
  getPublicProjectImageUrl,
  isProfileCvPath,
  isProjectImagePath,
} from "../../app/_lib/project-media";

const imagePath = "projects/jant-joj/88c0cd47-fcb7-4e51-8ec2-ae1190153c1f.webp";
const legacyImageUrl =
  "https://coco-test.supabase.co/storage/v1/object/public/coco-project-images/" + imagePath;

describe("private portfolio media references", () => {
  it("recognizes only generated project image paths", () => {
    expect(isProjectImagePath(imagePath)).toBe(true);
    expect(isProjectImagePath("../projects/jant-joj/image.webp")).toBe(false);
    expect(isProjectImagePath("projects/jant-joj/88c0cd47-fcb7-4e51-8ec2-ae1190153c1f.gif")).toBe(
      false,
    );
  });

  it("maps private images to publication-checked public and admin routes", () => {
    expect(getPublicProjectImageUrl("jant-joj", imagePath)).toBe(
      `/api/project-images/${imagePath}?project=jant-joj`,
    );
    expect(getAdminProjectImageUrl(imagePath)).toBe(`/api/admin/project-images/${imagePath}`);
  });

  it("routes legacy public bucket references through publication-checked endpoints", () => {
    expect(getProjectImageStoragePath(legacyImageUrl)).toBe(imagePath);
    expect(getPublicProjectImageUrl("jant-joj", legacyImageUrl)).toBe(
      `/api/project-images/${imagePath}?project=jant-joj&source=legacy`,
    );
    expect(getAdminProjectImageUrl(legacyImageUrl)).toBe(
      `/api/admin/project-images/${imagePath}?source=legacy`,
    );
  });

  it("routes historical local project images through guarded endpoints but keeps the portrait public", () => {
    expect(getPublicProjectImageUrl("welcome-joj-dakar-2026", "/images/Logojantjoj.jpeg")).toBe(
      "/api/project-images/legacy/Logojantjoj.jpeg?project=welcome-joj-dakar-2026",
    );
    expect(getAdminProjectImageUrl("/images/Logojantjoj.jpeg")).toBe(
      "/api/admin/project-images/legacy/Logojantjoj.jpeg",
    );
    expect(getPublicProjectImageUrl("welcome-joj-dakar-2026", "/images/photoprofile.png")).toBe(
      "/images/photoprofile.png",
    );
  });

  it("recognizes secondary images in project galleries", () => {
    expect(
      isLegacyProjectImageReferenced(
        {
          cover_image: null,
          gallery: [],
          source_details: {
            gallery: [{ src: "/images/AFFICHE A3.png", alt: "Affiche", label: "A3" }],
          },
        },
        "AFFICHE A3.png",
      ),
    ).toBe(true);
  });

  it("accepts only generated private CV paths", () => {
    expect(isProfileCvPath("cvs/88c0cd47-fcb7-4e51-8ec2-ae1190153c1f.pdf")).toBe(true);
    expect(isProfileCvPath(legacyImageUrl)).toBe(false);
    expect(isProfileCvPath("cvs/../../CV.pdf")).toBe(false);
  });
});
