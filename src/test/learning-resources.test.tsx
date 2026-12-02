import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  deleteLearningResourceAction: vi.fn(),
  saveLearningResourceAction: vi.fn(),
  refresh: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}));

vi.mock("../../app/admin/learning-resources/actions", () => ({
  deleteLearningResourceAction: mocks.deleteLearningResourceAction,
  saveLearningResourceAction: mocks.saveLearningResourceAction,
}));

import {
  getLearningResourceFileError,
  isLearningResourceFilePath,
  isSafeLearningResourceUrl,
} from "../../app/_lib/learning-resources";
import { LearningResourceManager } from "../../app/admin/learning-resources/resource-manager";
import type { LearningResourceRecord } from "../../app/_lib/learning-resources";

const linkId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";
const fileId = "fa08b74d-46dc-411d-80d5-0c15a9b5bcc6";

const resources: LearningResourceRecord[] = [
  {
    id: linkId,
    title: "Accessibilité web",
    description: "Repères pour le design inclusif.",
    resource_type: "article",
    external_url: "https://example.org/accessibility",
    module_name: "Design",
    topic: "Accessibilité",
    skill: "UI/UX",
    added_on: "2026-12-01",
    personal_notes: "À relire avant le prochain atelier.",
    file_path: null,
    file_name: null,
    file_size_bytes: null,
    file_mime_type: null,
    created_at: "2026-12-01T10:00:00.000Z",
    updated_at: "2026-12-01T10:00:00.000Z",
  },
  {
    id: fileId,
    title: "Cours de montage",
    description: null,
    resource_type: "file",
    external_url: null,
    module_name: "Audiovisuel",
    topic: "Montage vidéo",
    skill: "Premiere Pro",
    added_on: "2026-11-29",
    personal_notes: null,
    file_path: `resources/${fileId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`,
    file_name: "cours-montage.pdf",
    file_size_bytes: 4096,
    file_mime_type: "application/pdf",
    created_at: "2026-11-29T10:00:00.000Z",
    updated_at: "2026-11-29T10:00:00.000Z",
  },
];

describe("private learning resources", () => {
  beforeEach(() => {
    mocks.deleteLearningResourceAction.mockReset();
    mocks.saveLearningResourceAction.mockReset();
    mocks.refresh.mockReset();
  });

  it("accepts a matching PDF signature and rejects a spoofed PDF", () => {
    expect(
      getLearningResourceFileError({
        name: "cours.pdf",
        type: "application/pdf",
        size: 5,
        bytes: new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]),
      }),
    ).toBeNull();
    expect(
      getLearningResourceFileError({
        name: "cours.pdf",
        type: "application/pdf",
        size: 5,
        bytes: new Uint8Array([0x3c, 0x73, 0x63, 0x72, 0x69]),
      }),
    ).toContain("contenu réel");
  });

  it("requires a real ZIP local-file signature for modern Office documents", () => {
    expect(
      getLearningResourceFileError({
        name: "cours.docx",
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        size: 4,
        bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x04]),
      }),
    ).toBeNull();
    expect(
      getLearningResourceFileError({
        name: "cours.docx",
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        size: 4,
        bytes: new Uint8Array([0x50, 0x4b, 0x03, 0x00]),
      }),
    ).toContain("contenu réel");
  });

  it("accepts only scoped random file paths and safe HTTPS external links", () => {
    const path = `resources/${fileId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;
    expect(isLearningResourceFilePath(fileId, path, "application/pdf")).toBe(true);
    expect(isLearningResourceFilePath(linkId, path, "application/pdf")).toBe(false);
    expect(isSafeLearningResourceUrl("https://example.org/article")).toBe(true);
    expect(isSafeLearningResourceUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeLearningResourceUrl("https://user:secret@example.org")).toBe(false);
  });

  it("searches and filters the private collection while keeping files behind the admin route", () => {
    render(<LearningResourceManager resources={resources} />);

    expect(screen.getByRole("heading", { name: "Accessibilité web" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cours de montage" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Télécharger/ })).toHaveAttribute(
      "href",
      `/api/admin/learning-resources/${fileId}/file`,
    );

    fireEvent.change(screen.getByLabelText("Module"), { target: { value: "Design" } });
    expect(screen.getByRole("heading", { name: "Accessibilité web" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Cours de montage" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Rechercher par titre" }), {
      target: { value: "introuvable" },
    });
    expect(screen.getByRole("status")).toHaveTextContent(
      "Aucune ressource ne correspond à cette recherche.",
    );
  });

  it("requires deletion confirmation before calling the server action", () => {
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    render(<LearningResourceManager resources={resources.slice(0, 1)} />);

    fireEvent.click(screen.getByRole("button", { name: "Supprimer" }));

    expect(confirm).toHaveBeenCalledOnce();
    expect(mocks.deleteLearningResourceAction).not.toHaveBeenCalled();
    confirm.mockRestore();
  });
});
