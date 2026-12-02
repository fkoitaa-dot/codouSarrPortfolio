import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/require-admin.server", () => ({
  requireAdmin: mocks.requireAdmin,
}));

import { POST } from "../../app/api/admin/certifications/[id]/upload-url/route";

const certificationId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";

function context(id = certificationId) {
  return { params: Promise.resolve({ id }) };
}

function request(body: unknown) {
  return new Request("https://portfolio.example/api/admin/certifications/upload-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("private certification signed upload route", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
  });

  it("rejects malformed identifiers and file metadata", async () => {
    const invalidIdResponse = await POST(
      request({
        file_name: "certificate.pdf",
        file_size_bytes: 1024,
        file_mime_type: "application/pdf",
      }),
      context("not-a-uuid"),
    );
    const invalidFileResponse = await POST(
      request({
        file_name: "certificate.exe",
        file_size_bytes: 1024,
        file_mime_type: "application/pdf",
      }),
      context(),
    );
    const oversizedFileResponse = await POST(
      request({
        file_name: "certificate.pdf",
        file_size_bytes: 10 * 1024 * 1024 + 1,
        file_mime_type: "application/pdf",
      }),
      context(),
    );

    expect(invalidIdResponse.status).toBe(400);
    expect(invalidFileResponse.status).toBe(400);
    expect(oversizedFileResponse.status).toBe(400);
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("creates an upload token for the existing private certification bucket", async () => {
    const createSignedUploadUrl = vi.fn().mockResolvedValue({
      data: { token: "temporary-token", signedUrl: "must-not-be-returned" },
      error: null,
    });
    const storageFrom = vi.fn(() => ({ createSignedUploadUrl }));
    mocks.requireAdmin.mockResolvedValue({ storage: { from: storageFrom } });

    const response = await POST(
      request({
        file_name: "certificate.pdf",
        file_size_bytes: 1024,
        file_mime_type: "application/pdf",
      }),
      context(),
    );
    const body = await response.json();

    expect(storageFrom).toHaveBeenCalledWith("coco-certification-documents");
    expect(createSignedUploadUrl).toHaveBeenCalledWith(
      expect.stringMatching(
        new RegExp(`^certifications/${certificationId}/[0-9a-f-]{36}\\.pdf$`, "i"),
      ),
      { upsert: false },
    );
    expect(body).toMatchObject({
      token: "temporary-token",
      file_name: "certificate.pdf",
      file_size_bytes: 1024,
      file_mime_type: "application/pdf",
    });
    expect(body.signedUrl).toBeUndefined();
    expect(response.headers.get("cache-control")).toBe("private, no-store");
  });

  it("does not issue upload tokens when administrator authorization fails", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("not authorized"));

    await expect(
      POST(
        request({
          file_name: "certificate.pdf",
          file_size_bytes: 1024,
          file_mime_type: "application/pdf",
        }),
        context(),
      ),
    ).rejects.toThrow("not authorized");
  });
});
