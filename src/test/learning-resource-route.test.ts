import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/require-admin.server", () => ({
  requireAdmin: mocks.requireAdmin,
}));

import { GET } from "../../app/api/admin/learning-resources/[id]/file/route";

const resourceId = "fa08b74d-46dc-411d-80d5-0c15a9b5bcc6";
const filePath = `resources/${resourceId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;

function context(id = resourceId) {
  return { params: Promise.resolve({ id }) };
}

describe("private learning resource file route", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
  });

  it("rejects malformed identifiers before accessing Supabase", async () => {
    const response = await GET(
      new Request("https://portfolio.example/api/download/not-a-uuid"),
      context("not-a-uuid"),
    );

    expect(response.status).toBe(404);
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("does not create a signed download URL when administrator access is rejected", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("not authorized"));

    await expect(
      GET(new Request(`https://portfolio.example/api/download/${resourceId}`), context()),
    ).rejects.toThrow("not authorized");
  });

  it("redirects an administrator to a short-lived signed download URL", async () => {
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: {
          resource_type: "file",
          file_path: filePath,
          file_name: "lesson notes.pdf",
          file_mime_type: "application/pdf",
        },
        error: null,
      }),
    };
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: "https://storage.example/signed-download" },
      error: null,
    });
    const storageFrom = vi.fn(() => ({ createSignedUrl }));
    mocks.requireAdmin.mockResolvedValue({
      from: vi.fn(() => query),
      storage: { from: storageFrom },
    });

    const response = await GET(
      new Request(`https://portfolio.example/api/download/${resourceId}`),
      context(),
    );

    expect(storageFrom).toHaveBeenCalledWith("coco-learning-resources");
    expect(createSignedUrl).toHaveBeenCalledWith(filePath, 60, {
      download: "lesson notes.pdf",
    });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://storage.example/signed-download");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
  });

  it("does not sign paths outside the requested resource", async () => {
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      maybeSingle: vi.fn().mockResolvedValue({
        data: {
          resource_type: "file",
          file_path: "resources/another-id/file.pdf",
          file_name: "lesson.pdf",
          file_mime_type: "application/pdf",
        },
        error: null,
      }),
    };
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    const createSignedUrl = vi.fn();
    mocks.requireAdmin.mockResolvedValue({
      from: vi.fn(() => query),
      storage: { from: vi.fn(() => ({ createSignedUrl })) },
    });

    const response = await GET(
      new Request(`https://portfolio.example/api/download/${resourceId}`),
      context(),
    );

    expect(response.status).toBe(404);
    expect(createSignedUrl).not.toHaveBeenCalled();
  });
});
