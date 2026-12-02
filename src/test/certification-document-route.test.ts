import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createSupabaseServerClient: vi.fn(),
  createSupabaseServiceClient: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/server.server", () => ({
  createSupabaseServerClient: mocks.createSupabaseServerClient,
}));

vi.mock("../../app/_lib/supabase/service.server", () => ({
  createSupabaseServiceClient: mocks.createSupabaseServiceClient,
}));

import { GET } from "../../app/api/certifications/[id]/document/route";

const certificationId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";
const documentPath = `certifications/${certificationId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;

function createSingleResultQuery(data: unknown) {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue({ data, error: null }),
  };
  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  return query;
}

function createRequestContext() {
  return { params: Promise.resolve({ id: certificationId }) };
}

describe("public certification document route", () => {
  beforeEach(() => {
    mocks.createSupabaseServerClient.mockReset();
    mocks.createSupabaseServiceClient.mockReset();
  });

  it("does not read private document details for an unpublished certification", async () => {
    const certificationQuery = createSingleResultQuery(null);
    mocks.createSupabaseServerClient.mockResolvedValue({
      from: vi.fn(() => certificationQuery),
    });

    const response = await GET(new Request("https://portfolio.example"), createRequestContext());

    expect(response.status).toBe(404);
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("does not issue a public URL for a document marked private", async () => {
    const certificationQuery = createSingleResultQuery({ id: certificationId });
    const privateQuery = createSingleResultQuery({
      document_path: documentPath,
      document_mime_type: "application/pdf",
      document_is_public: false,
    });
    const createSignedUrl = vi.fn();
    mocks.createSupabaseServerClient.mockResolvedValue({
      from: vi.fn(() => certificationQuery),
    });
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn(() => privateQuery),
      storage: { from: vi.fn(() => ({ createSignedUrl })) },
    });

    const response = await GET(new Request("https://portfolio.example"), createRequestContext());

    expect(response.status).toBe(404);
    expect(createSignedUrl).not.toHaveBeenCalled();
  });

  it("issues only a temporary link for a published, explicitly public document", async () => {
    const certificationQuery = createSingleResultQuery({ id: certificationId });
    const privateQuery = createSingleResultQuery({
      document_path: documentPath,
      document_mime_type: "application/pdf",
      document_is_public: true,
    });
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: "https://storage.example/signed-document" },
      error: null,
    });
    mocks.createSupabaseServerClient.mockResolvedValue({
      from: vi.fn(() => certificationQuery),
    });
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn(() => privateQuery),
      storage: { from: vi.fn(() => ({ createSignedUrl })) },
    });

    const response = await GET(new Request("https://portfolio.example"), createRequestContext());

    expect(createSignedUrl).toHaveBeenCalledWith(documentPath, 300);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://storage.example/signed-document");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  });
});
