import { NextRequest } from "next/server";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createServerClient: vi.fn(),
  fetch: vi.fn<typeof fetch>(),
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: mocks.createServerClient,
}));

import { proxy } from "../../proxy";

const projectImage = "/images/Logojantjoj.jpeg";
const projectSlug = "welcome-joj-dakar-2026";

function project(published: boolean, coverImage = projectImage) {
  return {
    slug: projectSlug,
    published,
    cover_image: coverImage,
    gallery: [],
    source_details: {},
  };
}

function mockAdminSession(isAdmin: boolean) {
  const membershipQuery = {
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue({
      data: isAdmin ? { user_id: "admin-user" } : null,
      error: null,
    }),
  };
  membershipQuery.select.mockReturnValue(membershipQuery);
  membershipQuery.eq.mockReturnValue(membershipQuery);

  mocks.createServerClient.mockReturnValue({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: "admin-user" } },
        error: null,
      }),
    },
    from: vi.fn(() => membershipQuery),
  });
}

describe("legacy project image proxy", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://coco-test.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role-test-fixture");
    mocks.fetch.mockReset();
    mocks.createServerClient.mockReset();
    vi.stubGlobal("fetch", mocks.fetch);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("allows a referenced image when its project is published", async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify([project(true)]), { status: 200 }));

    const response = await proxy(new NextRequest(`https://coco.test${projectImage}`));

    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("x-middleware-next")).toBe("1");
    const [requestUrl, requestInit] = mocks.fetch.mock.calls[0] ?? [];
    expect(new URL(String(requestUrl)).searchParams.get("published")).toBe("eq.true");
    expect(new Headers(requestInit?.headers).get("apikey")).toBe("sb_publishable_test");
  });

  it("denies a draft image to a visitor through the generated public URL", async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify([project(false)]), { status: 200 }));

    const response = await proxy(
      new NextRequest(
        `https://coco.test/api/project-images/legacy/Logojantjoj.jpeg?project=${projectSlug}`,
      ),
    );

    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
    expect(mocks.createServerClient).not.toHaveBeenCalled();
  });

  it("denies direct access to a draft image at its original public path", async () => {
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify([project(false)]), { status: 200 }));

    const response = await proxy(new NextRequest(`https://coco.test${projectImage}`));

    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-next")).toBeNull();
  });

  it("allows a published secondary image referenced by the project gallery", async () => {
    mocks.fetch.mockResolvedValue(
      new Response(
        JSON.stringify([
          {
            ...project(true, "/images/cover.png"),
            gallery: [projectImage],
          },
        ]),
        { status: 200 },
      ),
    );

    const response = await proxy(
      new NextRequest(
        `https://coco.test/api/project-images/legacy/Logojantjoj.jpeg?project=${projectSlug}`,
      ),
    );

    expect(response.headers.get("x-middleware-rewrite")).toBe(`https://coco.test${projectImage}`);
  });

  it("allows an authenticated admin to preview an associated draft image", async () => {
    mockAdminSession(true);
    mocks.fetch.mockResolvedValue(new Response(JSON.stringify([project(false)]), { status: 200 }));

    const response = await proxy(
      new NextRequest("https://coco.test/api/admin/project-images/legacy/Logojantjoj.jpeg"),
    );

    expect(response.headers.get("x-middleware-rewrite")).toBe(
      "https://coco.test/images/Logojantjoj.jpeg",
    );
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    const [requestUrl, requestInit] = mocks.fetch.mock.calls[0] ?? [];
    expect(new URL(String(requestUrl)).searchParams.get("published")).toBeNull();
    expect(new Headers(requestInit?.headers).get("apikey")).toBe("service-role-test-fixture");
  });

  it("does not grant legacy draft-image previews to a non-admin account", async () => {
    mockAdminSession(false);

    const response = await proxy(
      new NextRequest("https://coco.test/api/admin/project-images/legacy/Logojantjoj.jpeg"),
    );

    expect(response.status).toBe(404);
    expect(mocks.fetch).not.toHaveBeenCalled();
  });

  it("denies an image that is not associated with a project", async () => {
    mocks.fetch.mockResolvedValue(
      new Response(JSON.stringify([project(true, "/images/another-project.png")]), { status: 200 }),
    );

    const response = await proxy(new NextRequest("https://coco.test/images/unassociated.png"));

    expect(response.status).toBe(404);
    expect(response.headers.get("x-middleware-next")).toBeNull();
  });

  it("fails closed when Supabase cannot verify project publication", async () => {
    mocks.fetch.mockResolvedValue(new Response("unavailable", { status: 503 }));

    const response = await proxy(
      new NextRequest(
        `https://coco.test/api/project-images/legacy/Logojantjoj.jpeg?project=${projectSlug}`,
      ),
    );

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(await response.text()).toBe("");
  });

  it("keeps the public profile portrait outside project-image authorization", async () => {
    const response = await proxy(new NextRequest("https://coco.test/images/photoprofile.png"));

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(mocks.fetch).not.toHaveBeenCalled();
  });
});
