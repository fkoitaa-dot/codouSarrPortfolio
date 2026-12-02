import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createSupabaseServiceClient: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/service.server", () => ({
  createSupabaseServiceClient: mocks.createSupabaseServiceClient,
}));

import { GET } from "../../app/api/profile/cv/route";

const profileId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";
const cvPath = "cvs/88c0cd47-fcb7-4e51-8ec2-ae1190153c1f.pdf";

function createQuery(data: unknown) {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue({ data, error: null }),
  };
  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  return query;
}

describe("public private-CV route", () => {
  beforeEach(() => {
    mocks.createSupabaseServiceClient.mockReset();
  });

  it("issues only a temporary URL for a private CV stored under the expected path", async () => {
    const profileQuery = createQuery({ id: profileId });
    const privateProfileQuery = createQuery({ cv_url: cvPath });
    const createSignedUrl = vi.fn().mockResolvedValue({
      data: { signedUrl: "https://storage.example/temporary-cv" },
      error: null,
    });
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn((table: string) => (table === "profile" ? profileQuery : privateProfileQuery)),
      storage: { from: vi.fn(() => ({ createSignedUrl })) },
    });

    const response = await GET();

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("https://storage.example/temporary-cv");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(createSignedUrl).toHaveBeenCalledWith(cvPath, 60);
  });

  it("does not sign a legacy public CV URL", async () => {
    const profileQuery = createQuery({ id: profileId });
    const privateProfileQuery = createQuery({
      cv_url: "https://coco-test.supabase.co/storage/v1/object/public/coco-profile-files/old.pdf",
    });
    const createSignedUrl = vi.fn();
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn((table: string) => (table === "profile" ? profileQuery : privateProfileQuery)),
      storage: { from: vi.fn(() => ({ createSignedUrl })) },
    });

    const response = await GET();

    expect(response.status).toBe(404);
    expect(createSignedUrl).not.toHaveBeenCalled();
  });
});
