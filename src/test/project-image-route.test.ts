import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createClient: vi.fn(),
  createSupabaseServiceClient: vi.fn(),
  fetch: vi.fn<typeof fetch>(),
}));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mocks.createClient,
}));

vi.mock("../../app/_lib/supabase/service.server", () => ({
  createSupabaseServiceClient: mocks.createSupabaseServiceClient,
}));

import { GET } from "../../app/api/project-images/[...path]/route";

const imagePath = "projects/jant-joj/88c0cd47-fcb7-4e51-8ec2-ae1190153c1f.webp";

function createProjectQuery(data: unknown) {
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue({ data, error: null }),
  };
  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  return query;
}

function createContext() {
  return {
    params: Promise.resolve({ path: imagePath.split("/") }),
  };
}

function createRequest(url = "https://portfolio.example/api/project-images/file?project=jant-joj") {
  return new Request(url);
}

describe("private project image route", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://coco-test.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    mocks.createClient.mockReset();
    mocks.createSupabaseServiceClient.mockReset();
    mocks.fetch.mockReset();
    vi.stubGlobal("fetch", mocks.fetch);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("does not load an image for a draft project", async () => {
    const projectQuery = createProjectQuery(null);
    const download = vi.fn();
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn(() => projectQuery),
      storage: { from: vi.fn(() => ({ download })) },
    });

    const response = await GET(createRequest(), createContext());

    expect(response.status).toBe(404);
    expect(download).not.toHaveBeenCalled();
  });

  it("does not load an image that is not referenced by the published project", async () => {
    const projectQuery = createProjectQuery({
      cover_image: "projects/jant-joj/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa.webp",
      gallery: [],
      source_details: {},
    });
    const download = vi.fn();
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn(() => projectQuery),
      storage: { from: vi.fn(() => ({ download })) },
    });

    const response = await GET(createRequest(), createContext());

    expect(response.status).toBe(404);
    expect(download).not.toHaveBeenCalled();
  });

  it("streams only a referenced image from a published project without a signed URL", async () => {
    const projectQuery = createProjectQuery({
      cover_image: imagePath,
      gallery: [],
      source_details: {},
    });
    const image = new Blob(["image-data"], { type: "image/webp" });
    Object.defineProperty(image, "arrayBuffer", {
      value: async () => new TextEncoder().encode("image-data").buffer,
    });
    const download = vi.fn().mockResolvedValue({
      data: image,
      error: null,
    });
    const storageFrom = vi.fn(() => ({ download }));
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn(() => projectQuery),
      storage: { from: storageFrom },
    });

    const response = await GET(createRequest(), createContext());

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/webp");
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.text()).toBe("image-data");
    expect(storageFrom).toHaveBeenCalledWith("coco-project-images-private");
    expect(download).toHaveBeenCalledWith(imagePath);
  });

  it("serves legacy bucket images only when the published project references them", async () => {
    const legacyUrl = `https://coco-test.supabase.co/storage/v1/object/public/coco-project-images/${imagePath}`;
    const projectQuery = createProjectQuery({
      cover_image: legacyUrl,
      gallery: [],
      source_details: {},
    });
    const getPublicUrl = vi.fn(() => ({
      data: {
        publicUrl: `https://coco-test.supabase.co/storage/v1/object/public/coco-project-images/${imagePath}`,
      },
    }));
    const storageFrom = vi.fn(() => ({ getPublicUrl }));
    mocks.createClient.mockReturnValue({
      from: vi.fn(() => projectQuery),
      storage: { from: storageFrom },
    });
    mocks.fetch.mockResolvedValue(new Response("legacy-image-data", { status: 200 }));

    const response = await GET(
      createRequest(
        `https://portfolio.example/api/project-images/${imagePath}?project=jant-joj&source=legacy`,
      ),
      createContext(),
    );

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("legacy-image-data");
    expect(mocks.createClient).toHaveBeenCalledWith(
      "https://coco-test.supabase.co",
      "sb_publishable_test",
      { auth: { autoRefreshToken: false, persistSession: false } },
    );
    expect(storageFrom).toHaveBeenCalledWith("coco-project-images");
    expect(getPublicUrl).toHaveBeenCalledWith(imagePath);
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("does not fetch a legacy bucket image for an unpublished project", async () => {
    const projectQuery = createProjectQuery(null);
    const getPublicUrl = vi.fn();
    mocks.createClient.mockReturnValue({
      from: vi.fn(() => projectQuery),
      storage: { from: vi.fn(() => ({ getPublicUrl })) },
    });

    const response = await GET(
      createRequest(
        `https://portfolio.example/api/project-images/${imagePath}?project=jant-joj&source=legacy`,
      ),
      createContext(),
    );

    expect(response.status).toBe(404);
    expect(getPublicUrl).not.toHaveBeenCalled();
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("recognizes gallery images stored in source details as project references", async () => {
    const projectQuery = createProjectQuery({
      cover_image: null,
      gallery: [],
      source_details: { gallery: [{ src: imagePath, alt: "Gallery image", label: "Secondary" }] },
    });
    const image = new Blob(["image-data"]);
    Object.defineProperty(image, "arrayBuffer", {
      value: async () => new TextEncoder().encode("image-data").buffer,
    });
    const download = vi.fn().mockResolvedValue({
      data: image,
      error: null,
    });
    mocks.createSupabaseServiceClient.mockReturnValue({
      from: vi.fn(() => projectQuery),
      storage: { from: vi.fn(() => ({ download })) },
    });

    const response = await GET(createRequest(), createContext());

    expect(response.status).toBe(200);
    expect(download).toHaveBeenCalledWith(imagePath);
  });
});
