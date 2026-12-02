import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  ProjectImagePicker,
  type ProjectImageSelection,
} from "../../app/admin/projects/project-image-picker";
import {
  getProfileCvFileError,
  getProjectImageFileError,
  MAX_PROFILE_CV_BYTES,
  MAX_PROJECT_IMAGE_BYTES,
} from "../../app/admin/projects/project-image-upload";

function imageFile(name: string, type: string, size: number) {
  return { name, type, size };
}

describe("project image upload validation", () => {
  it.each([
    ["cover.jpg", "image/jpeg"],
    ["cover.jpeg", "image/jpeg"],
    ["cover.png", "image/png"],
    ["cover.webp", "image/webp"],
  ])("accepts %s images", (name, type) => {
    expect(getProjectImageFileError(imageFile(name, type, 1024))).toBeNull();
  });

  it("rejects unsupported extensions and mismatched MIME types", () => {
    expect(getProjectImageFileError(imageFile("cover.gif", "image/gif", 1024))).toContain(
      "Format non accepté",
    );
    expect(getProjectImageFileError(imageFile("cover.jpg", "image/png", 1024))).toContain(
      "ne correspond pas",
    );
  });

  it("enforces the configured file size and rejects empty files", () => {
    expect(
      getProjectImageFileError(imageFile("cover.webp", "image/webp", MAX_PROJECT_IMAGE_BYTES)),
    ).toBeNull();
    expect(
      getProjectImageFileError(imageFile("cover.webp", "image/webp", MAX_PROJECT_IMAGE_BYTES + 1)),
    ).toContain("trop volumineux");
    expect(getProjectImageFileError(imageFile("cover.webp", "image/webp", 0))).toContain("vide");
  });
});

describe("profile CV upload validation", () => {
  it("accepts PDF files up to the configured size limit", () => {
    expect(
      getProfileCvFileError(imageFile("cv.pdf", "application/pdf", MAX_PROFILE_CV_BYTES)),
    ).toBeNull();
  });

  it("rejects non-PDF files, mismatched MIME types, and files over the limit", () => {
    expect(getProfileCvFileError(imageFile("cv.docx", "", 1024))).toContain("Format non accepté");
    expect(getProfileCvFileError(imageFile("cv.pdf", "image/png", 1024))).toContain(
      "Format non accepté",
    );
    expect(
      getProfileCvFileError(imageFile("cv.pdf", "application/pdf", MAX_PROFILE_CV_BYTES + 1)),
    ).toContain("trop volumineux");
    expect(getProfileCvFileError(imageFile("cv.pdf", "application/pdf", 0))).toContain("vide");
  });
});

describe("ProjectImagePicker", () => {
  const props = {
    title: "Image de couverture",
    help: "Formats acceptés.",
    images: [] as ProjectImageSelection[],
    maxImages: 1,
    multiple: false,
    busy: false,
    onAdd: vi.fn(),
    onReplace: vi.fn(),
    onRemove: vi.fn(),
  };

  it("opens the file picker and passes a valid selected image to the form", () => {
    const onAdd = vi.fn();
    const { container } = render(<ProjectImagePicker {...props} onAdd={onAdd} />);
    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("Image input was not rendered.");
    const click = vi.spyOn(input, "click");
    const file = new File(["image"], "cover.webp", { type: "image/webp" });

    fireEvent.click(screen.getByRole("button", { name: "Choisir une image" }));
    fireEvent.change(input, { target: { files: [file] } });

    expect(click).toHaveBeenCalledOnce();
    expect(onAdd).toHaveBeenCalledWith([file]);
  });

  it("shows a clear error and does not add unsupported files", () => {
    const onAdd = vi.fn();
    const { container } = render(<ProjectImagePicker {...props} onAdd={onAdd} />);
    const input = container.querySelector('input[type="file"]');
    if (!(input instanceof HTMLInputElement)) throw new Error("Image input was not rendered.");

    fireEvent.change(input, {
      target: { files: [new File(["image"], "cover.gif", { type: "image/gif" })] },
    });

    expect(screen.getByRole("alert")).toHaveTextContent("Format non accepté");
    expect(onAdd).not.toHaveBeenCalled();
  });

  it("supports replacing and removing an existing image", () => {
    const onReplace = vi.fn();
    const onRemove = vi.fn();
    const existingImage = { id: "cover", src: "https://example.test/cover.png" };
    const { container } = render(
      <ProjectImagePicker
        {...props}
        images={[existingImage]}
        onReplace={onReplace}
        onRemove={onRemove}
      />,
    );
    const inputs = container.querySelectorAll('input[type="file"]');
    const replaceInput = inputs[1];
    if (!(replaceInput instanceof HTMLInputElement)) {
      throw new Error("Image replacement input was not rendered.");
    }
    const replacement = new File(["new image"], "new-cover.png", { type: "image/png" });

    fireEvent.click(screen.getByRole("button", { name: "Remplacer image de couverture 1" }));
    fireEvent.change(replaceInput, {
      target: { files: [replacement] },
    });
    fireEvent.click(screen.getByRole("button", { name: "Retirer image de couverture 1" }));

    expect(onReplace).toHaveBeenCalledWith(0, replacement);
    expect(onRemove).toHaveBeenCalledWith(0);
  });
});
