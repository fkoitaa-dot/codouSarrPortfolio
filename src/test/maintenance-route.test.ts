import { NextRequest } from "next/server";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "../../app/maintenance/route";
import { proxy } from "../../proxy";

describe("maintenance response route", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://coco-test.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "server_secret_test");
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("returns a French no-store 503 page while maintenance is enabled", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify([{ maintenance_enabled: true }]), { status: 200 }),
    );
    const request = new NextRequest("https://coco.test/maintenance");

    const response = await GET(request);
    const html = await response.text();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(html).toContain("Site en maintenance");
    expect(html).toContain("Nous revenons bientôt !");
    expect(html).toContain("Merci pour votre patience ❤️");
    expect(html).not.toContain("server_secret_test");
  });

  it("returns no maintenance content when maintenance is disabled", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify([{ maintenance_enabled: false }]), { status: 200 }),
    );
    const request = new NextRequest("https://coco.test/maintenance");

    const response = await GET(request);

    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });

  it("rewrites public requests to the maintenance response when enabled", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify([{ maintenance_enabled: true }]), { status: 200 }),
    );
    const request = new NextRequest("https://coco.test/");

    const response = await proxy(request);

    expect(response.headers.get("x-middleware-rewrite")).toBe("https://coco.test/maintenance");
  });

  it("fails closed with HTTP 503 when Supabase cannot verify maintenance status", async () => {
    fetchMock.mockRejectedValue(new Error("network unavailable"));
    const request = new NextRequest("https://coco.test/");

    const response = await proxy(request);
    const body = await response.text();

    expect(response.status).toBe(503);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(body).toContain("Service temporairement indisponible.");
    expect(body).not.toContain("portfolio");
    expect(body).not.toContain("server_secret_test");
  });

  it("does not apply the maintenance gate to the admin login route", async () => {
    const request = new NextRequest("https://coco.test/admin/login");

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(response.headers.get("location")).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("serves known public static assets while maintenance is enabled", async () => {
    const request = new NextRequest("https://coco.test/images/photoprofile.png");

    const response = await proxy(request);

    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("blocks the historical CV file in public assets without querying Supabase", async () => {
    const request = new NextRequest("https://coco.test/CV%20-CODOU%20SARR.pdf");

    const response = await proxy(request);

    expect(response.status).toBe(404);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("keeps API routes behind the maintenance gate", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify([{ maintenance_enabled: true }]), { status: 200 }),
    );
    const request = new NextRequest(
      "https://coco.test/api/admin/learning-resources/88c0cd47-fcb7-4e51-8ec2-ae1190153c1f/file",
    );

    const response = await proxy(request);

    expect(response.headers.get("x-middleware-rewrite")).toBe("https://coco.test/maintenance");
    expect(fetchMock).toHaveBeenCalledOnce();
  });
});
