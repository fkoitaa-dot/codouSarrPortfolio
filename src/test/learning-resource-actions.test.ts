import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("../../app/_lib/supabase/require-admin.server", () => ({
  requireAdmin: mocks.requireAdmin,
}));

import {
  deleteLearningResourceAction,
  saveLearningResourceAction,
} from "../../app/admin/learning-resources/actions";

const resourceId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";

function createForm(overrides: Record<string, string> = {}) {
  const formData = new FormData();
  const values = {
    id: resourceId,
    title: "Tutoriel accessibilité",
    description: "Notes de référence.",
    resource_type: "article",
    external_url: "https://example.org/a11y",
    module_name: "Design",
    topic: "Accessibilité",
    skill: "UI/UX",
    added_on: "2026-12-01",
    personal_notes: "À relire.",
    file_path: "",
    file_name: "",
    file_size_bytes: "",
    file_mime_type: "",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

function pdfBlob(size = 2048, validSignature = true) {
  const bytes = new Uint8Array(size);
  bytes.set(validSignature ? [0x25, 0x50, 0x44, 0x46, 0x2d] : [0x00, 0x00, 0x00, 0x00, 0x00]);
  return {
    size,
    type: "application/pdf",
    slice: (start: number, end: number) => ({
      arrayBuffer: async () => {
        const sliced = bytes.slice(start, end);
        return sliced.buffer.slice(
          sliced.byteOffset,
          sliced.byteOffset + sliced.byteLength,
        ) as ArrayBuffer;
      },
    }),
  };
}

function createAdminClient() {
  const maybeSingle = vi.fn().mockResolvedValue({ data: null, error: null });
  const select = vi.fn().mockReturnValue({
    eq: vi.fn().mockReturnValue({ maybeSingle }),
  });
  const insert = vi.fn().mockResolvedValue({ error: null });
  const update = vi.fn().mockReturnValue({
    eq: vi.fn().mockResolvedValue({ error: null }),
  });
  const download = vi.fn().mockResolvedValue({ data: pdfBlob(), error: null });
  const storageFrom = vi.fn(() => ({ download }));
  const from = vi.fn(() => ({ select, insert, update }));
  mocks.requireAdmin.mockResolvedValue({ from, storage: { from: storageFrom } });
  return { from, insert, update, download };
}

describe("personal learning resource actions", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
    mocks.revalidatePath.mockReset();
  });

  it("rejects insecure external URLs before requesting an admin client", async () => {
    const result = await saveLearningResourceAction(
      createForm({ external_url: "javascript:alert(1)" }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("HTTPS");
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("saves an external resource with reusable free-form tags", async () => {
    const { insert } = createAdminClient();

    const result = await saveLearningResourceAction(createForm());

    expect(result).toEqual({ status: "success", message: "Ressource enregistrée." });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: resourceId,
        title: "Tutoriel accessibilité",
        resource_type: "article",
        external_url: "https://example.org/a11y",
        module_name: "Design",
        topic: "Accessibilité",
        skill: "UI/UX",
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/learning-resources");
  });

  it("saves metadata that points to a validated private upload", async () => {
    const { insert, download } = createAdminClient();
    const filePath = `resources/${resourceId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;
    const result = await saveLearningResourceAction(
      createForm({
        resource_type: "file",
        external_url: "",
        file_path: filePath,
        file_name: "cours.pdf",
        file_size_bytes: "2048",
        file_mime_type: "application/pdf",
      }),
    );

    expect(result.status).toBe("success");
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        resource_type: "file",
        external_url: null,
        file_path: filePath,
        file_name: "cours.pdf",
        file_size_bytes: 2048,
        file_mime_type: "application/pdf",
      }),
    );
    expect(download).toHaveBeenCalledWith(filePath);
  });

  it("rejects a stored file whose content signature does not match its MIME type", async () => {
    const { insert } = createAdminClient();
    const download = vi.fn().mockResolvedValue({ data: pdfBlob(2048, false), error: null });
    const storageFrom = vi.fn(() => ({ download }));
    mocks.requireAdmin.mockResolvedValue({
      from: vi.fn(() => ({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        insert,
      })),
      storage: { from: storageFrom },
    });

    const result = await saveLearningResourceAction(
      createForm({
        resource_type: "file",
        external_url: "",
        file_path: `resources/${resourceId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`,
        file_name: "cours.pdf",
        file_size_bytes: "2048",
        file_mime_type: "application/pdf",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("contenu réel");
    expect(insert).not.toHaveBeenCalled();
  });

  it("updates an existing resource instead of creating a duplicate", async () => {
    const maybeSingle = vi.fn().mockResolvedValue({
      data: { id: resourceId, file_path: null },
      error: null,
    });
    const select = vi.fn().mockReturnValue({
      eq: vi.fn().mockReturnValue({ maybeSingle }),
    });
    const updateEq = vi.fn().mockResolvedValue({ error: null });
    const update = vi.fn().mockReturnValue({ eq: updateEq });
    const insert = vi.fn();
    mocks.requireAdmin.mockResolvedValue({
      from: vi.fn(() => ({ select, update, insert })),
    });

    const result = await saveLearningResourceAction(
      createForm({ title: "Tutoriel accessibilité mis à jour" }),
    );

    expect(result.status).toBe("success");
    expect(update).toHaveBeenCalledOnce();
    expect(updateEq).toHaveBeenCalledWith("id", resourceId);
    expect(insert).not.toHaveBeenCalled();
  });

  it("rejects a file resource without a valid uploaded file reference", async () => {
    const result = await saveLearningResourceAction(
      createForm({
        resource_type: "file",
        external_url: "",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("Téléversez un fichier");
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("deletes only the selected resource and keeps a still-referenced file", async () => {
    const filePath = `resources/${resourceId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;
    const existing = vi.fn().mockResolvedValue({ data: { file_path: filePath }, error: null });
    const deleted = vi.fn().mockResolvedValue({ data: { id: resourceId }, error: null });
    const referenced = vi
      .fn()
      .mockResolvedValue({ data: [{ id: "fa08b74d-46dc-411d-80d5-0c15a9b5bcc6" }], error: null });
    const select = vi
      .fn()
      .mockReturnValueOnce({ eq: vi.fn().mockReturnValue({ maybeSingle: existing }) })
      .mockReturnValueOnce({ eq: vi.fn().mockReturnValue({ limit: referenced }) });
    const deleteQuery = {
      eq: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({ maybeSingle: deleted }),
      }),
    };
    const remove = vi.fn();
    const from = vi.fn(() => ({ select, delete: vi.fn(() => deleteQuery) }));
    mocks.requireAdmin.mockResolvedValue({
      from,
      storage: { from: vi.fn(() => ({ remove })) },
    });

    const result = await deleteLearningResourceAction(resourceId);

    expect(result).toEqual({
      status: "success",
      message: "Ressource supprimée. Le fichier reste conservé car il est encore référencé.",
    });
    expect(remove).not.toHaveBeenCalled();
  });

  it("removes the file only after deleting the resource and checking for references", async () => {
    const filePath = `resources/${resourceId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;
    const existing = vi.fn().mockResolvedValue({ data: { file_path: filePath }, error: null });
    const deleted = vi.fn().mockResolvedValue({ data: { id: resourceId }, error: null });
    const noReferences = vi.fn().mockResolvedValue({ data: [], error: null });
    const select = vi
      .fn()
      .mockReturnValueOnce({ eq: vi.fn().mockReturnValue({ maybeSingle: existing }) })
      .mockReturnValueOnce({ eq: vi.fn().mockReturnValue({ limit: noReferences }) });
    const remove = vi.fn().mockResolvedValue({ error: null });
    const from = vi.fn(() => ({
      select,
      delete: vi.fn(() => ({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({ maybeSingle: deleted }),
        }),
      })),
    }));
    mocks.requireAdmin.mockResolvedValue({
      from,
      storage: { from: vi.fn(() => ({ remove })) },
    });

    const result = await deleteLearningResourceAction(resourceId);

    expect(result).toEqual({ status: "success", message: "Ressource supprimée." });
    expect(remove).toHaveBeenCalledWith([filePath]);
  });
});
