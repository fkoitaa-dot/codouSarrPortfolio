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
  saveCertificationAction,
  setCertificationPublication,
} from "../../app/admin/certifications/actions";

const certificationId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";

function createCertificationForm(overrides: Record<string, string> = {}) {
  const formData = new FormData();
  const values = {
    id: certificationId,
    name: "Certification de design",
    name_en: "",
    issuer: "Centre de formation",
    issuer_en: "",
    description: "Description de la certification",
    description_en: "",
    obtained_on: "2026-03-02",
    expires_on: "",
    credential_id: "",
    verification_url: "https://example.org/verify",
    document_path: "",
    document_name: "",
    document_size_bytes: "",
    document_mime_type: "",
    document_is_public: "false",
    published: "false",
    sort_order: "0",
    ...overrides,
  };
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

function pdfBlob(validSignature = true) {
  const bytes = new TextEncoder().encode(validSignature ? "%PDF-test" : "not-a-pdf");
  return {
    size: bytes.byteLength,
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
  const select = vi.fn().mockReturnValue({ eq: vi.fn().mockReturnValue({ maybeSingle }) });
  const insert = vi.fn().mockResolvedValue({ error: null });
  const updateMaybeSingle = vi.fn().mockResolvedValue({
    data: { id: certificationId },
    error: null,
  });
  const updateSelect = vi.fn().mockReturnValue({
    maybeSingle: updateMaybeSingle,
  });
  const updateEq = vi.fn().mockReturnValue({ select: updateSelect });
  const update = vi.fn().mockReturnValue({ eq: updateEq });
  const upsert = vi.fn().mockResolvedValue({ error: null });
  const download = vi.fn().mockResolvedValue({ data: pdfBlob(), error: null });
  const storageFrom = vi.fn(() => ({ download }));
  const from = vi.fn(() => ({ select, insert, update, upsert }));
  mocks.requireAdmin.mockResolvedValue({ from, storage: { from: storageFrom } });
  return { from, insert, update, upsert, download };
}

describe("certification administration actions", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
    mocks.revalidatePath.mockReset();
  });

  it("rejects insecure verification links before requesting an admin client", async () => {
    const result = await saveCertificationAction(
      createCertificationForm({ verification_url: "http://example.org/verify" }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("HTTPS");
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("saves a new certification as an unpublished record", async () => {
    const { insert } = createAdminClient();

    const result = await saveCertificationAction(createCertificationForm());

    expect(result).toEqual({ status: "success", message: "Certification enregistrée." });
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: certificationId,
        name: "Certification de design",
        published: false,
        obtained_on: "2026-03-02",
        verification_url: "https://example.org/verify",
      }),
    );
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/");
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/certifications");
  });

  it("checks the stored document content before saving private certification details", async () => {
    const { insert, upsert, download } = createAdminClient();
    const documentPath = `certifications/${certificationId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;

    const result = await saveCertificationAction(
      createCertificationForm({
        document_path: documentPath,
        document_name: "certificate.pdf",
        document_size_bytes: String(pdfBlob().size),
        document_mime_type: "application/pdf",
      }),
    );

    expect(result.status).toBe("success");
    expect(download).toHaveBeenCalledWith(documentPath);
    expect(insert).toHaveBeenCalledOnce();
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        certification_id: certificationId,
        document_path: documentPath,
        document_mime_type: "application/pdf",
      }),
      { onConflict: "certification_id" },
    );
  });

  it("rejects a certification document with a mismatched content signature", async () => {
    const { insert } = createAdminClient();
    const download = vi.fn().mockResolvedValue({ data: pdfBlob(false), error: null });
    mocks.requireAdmin.mockResolvedValue({
      from: vi.fn(() => ({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
        insert,
        upsert: vi.fn(),
      })),
      storage: { from: vi.fn(() => ({ download })) },
    });
    const documentPath = `certifications/${certificationId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;

    const result = await saveCertificationAction(
      createCertificationForm({
        document_path: documentPath,
        document_name: "certificate.pdf",
        document_size_bytes: String(pdfBlob(false).size),
        document_mime_type: "application/pdf",
      }),
    );

    expect(result.status).toBe("error");
    expect(result.message).toContain("contenu réel");
    expect(insert).not.toHaveBeenCalled();
  });

  it("updates publication without changing other certification fields", async () => {
    const { update } = createAdminClient();

    const result = await setCertificationPublication(certificationId, true);

    expect(result).toEqual({ status: "success", message: "Certification publiée." });
    expect(update).toHaveBeenCalledWith({ published: true });
  });
});
