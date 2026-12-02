import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createSupabaseServiceClient: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/service.server", () => ({
  createSupabaseServiceClient: mocks.createSupabaseServiceClient,
}));

import { POST } from "../../app/api/contact/route";

function contactBody(overrides: Record<string, unknown> = {}) {
  return {
    name: "Awa Diop",
    email: "awa@example.com",
    subject: "Collaboration",
    message: "Bonjour, je souhaite échanger avec vous.",
    contact_reference: "",
    ...overrides,
  };
}

function request(
  body: unknown,
  vercelAddress: string | null = "203.0.113.10",
  additionalHeaders: Record<string, string> = {},
) {
  const headers = new Headers({
    "Content-Type": "application/json",
    ...additionalHeaders,
  });
  if (vercelAddress !== null) headers.set("x-vercel-forwarded-for", vercelAddress);

  return new Request("https://portfolio.example/api/contact", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

function configureServiceClient(
  options: {
    initialCount?: number;
    insertError?: { code: string } | null;
    rateLimitError?: { code: string } | null;
  } = {},
) {
  let submissionCount = options.initialCount ?? 0;
  const rateLimitQuery = vi.fn().mockImplementation(async () => ({
    count: submissionCount,
    error: options.rateLimitError ?? null,
  }));
  const gt = vi.fn(() => rateLimitQuery());
  const eq = vi.fn(() => ({ gt }));
  const select = vi.fn(() => ({ eq }));
  const insert = vi.fn().mockImplementation(async () => {
    if (!options.insertError) submissionCount += 1;
    return { error: options.insertError ?? null };
  });
  const from = vi.fn(() => ({ select, insert }));

  mocks.createSupabaseServiceClient.mockReturnValue({ from });
  return { eq, from, gt, insert, rateLimitQuery, select };
}

describe("public contact message route", () => {
  beforeEach(() => {
    mocks.createSupabaseServiceClient.mockReset();
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "server-only-test-key");
    vi.stubEnv("VERCEL", "1");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("stores validated messages without returning private message data", async () => {
    const { insert, select, eq } = configureServiceClient();

    const response = await POST(request(contactBody(), "203.0.113.21"));

    expect(response.status).toBe(201);
    expect(response.headers.get("cache-control")).toBe("no-store");
    const responseBody = await response.json();
    expect(responseBody).toEqual({ accepted: true, stored: true, emailSent: true });
    expect(JSON.stringify(responseBody)).not.toContain("server-only-test-key");
    expect(insert).toHaveBeenCalledWith({
      name: "Awa Diop",
      email: "awa@example.com",
      subject: "Collaboration",
      message: "Bonjour, je souhaite échanger avec vous.",
      sender_ip_hash: expect.stringMatching(/^[a-f0-9]{64}$/),
    });
    expect(select).toHaveBeenCalledWith("sender_ip_hash", { count: "exact", head: true });
    expect(eq).toHaveBeenCalledWith("sender_ip_hash", expect.stringMatching(/^[a-f0-9]{64}$/));
    expect(fetch).toHaveBeenCalledWith(
      "https://formspree.io/f/mppdgwgd",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          name: "Awa Diop",
          email: "awa@example.com",
          subject: "Collaboration",
          message: "Bonjour, je souhaite échanger avec vous.",
        }),
      }),
    );
  });

  it("rejects missing required fields and invalid email addresses", async () => {
    const invalidEmail = await POST(
      request(contactBody({ email: "not-an-email" }), "203.0.113.22"),
    );
    const missingMessage = await POST(request(contactBody({ message: "  " }), "203.0.113.23"));

    expect(invalidEmail.status).toBe(400);
    expect(missingMessage.status).toBe(400);
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("silently accepts a filled honeypot without storing the submission", async () => {
    const response = await POST(
      request(contactBody({ contact_reference: "spam.example" }), "203.0.113.24"),
    );

    expect(response.status).toBe(202);
    expect(await response.json()).toEqual({ accepted: true });
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("rate-limits repeated submissions from the same client address", async () => {
    const { insert } = configureServiceClient();
    const address = "203.0.113.25";

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await POST(request(contactBody(), address));
      expect(response.status).toBe(201);
    }

    const limitedResponse = await POST(request(contactBody(), address));

    expect(limitedResponse.status).toBe(429);
    expect(limitedResponse.headers.get("retry-after")).toBe("900");
    expect(insert).toHaveBeenCalledTimes(5);
  });

  it("uses Vercel's validated address instead of client-supplied forwarding headers", async () => {
    const { eq } = configureServiceClient();
    const clientAddress = "203.0.113.28";

    await POST(
      request(contactBody(), clientAddress, {
        "x-forwarded-for": "198.51.100.100",
        "x-real-ip": "198.51.100.101",
      }),
    );

    const expectedHash = createHmac("sha256", "server-only-test-key")
      .update(clientAddress)
      .digest("hex");
    expect(eq).toHaveBeenCalledWith("sender_ip_hash", expectedHash);
  });

  it("fails closed when Vercel's IP header is missing, even if other IP headers are supplied", async () => {
    const response = await POST(
      request(contactBody(), null, {
        "x-forwarded-for": "198.51.100.100",
        "x-real-ip": "198.51.100.101",
      }),
    );

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "Impossible de vérifier l’adresse de connexion. Veuillez réessayer plus tard.",
    });
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("fails closed for malformed or chained Vercel IP values", async () => {
    const response = await POST(request(contactBody(), "198.51.100.100, 203.0.113.28"));

    expect(response.status).toBe(503);
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("does not trust forwarded IP headers outside a Vercel runtime", async () => {
    vi.stubEnv("VERCEL", "0");

    const response = await POST(
      request(contactBody(), "203.0.113.28", {
        "x-forwarded-for": "203.0.113.28",
        "x-real-ip": "203.0.113.28",
      }),
    );

    expect(response.status).toBe(503);
    expect(mocks.createSupabaseServiceClient).not.toHaveBeenCalled();
  });

  it("does not accept a message when the persistent rate-limit check fails", async () => {
    const { insert } = configureServiceClient({ rateLimitError: { code: "XX000" } });

    const response = await POST(request(contactBody(), "203.0.113.27"));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "La protection anti-spam est temporairement indisponible.",
    });
    expect(insert).not.toHaveBeenCalled();
  });

  it("returns an explicit temporary error when Supabase cannot store a message", async () => {
    configureServiceClient({ insertError: { code: "XX000" } });

    const response = await POST(request(contactBody(), "203.0.113.26"));

    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({
      error: "Le message n’a pas pu être enregistré.",
    });
    expect(fetch).not.toHaveBeenCalled();
  });

  it("confirms database storage but reports when the email notification fails", async () => {
    configureServiceClient();
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 422 }));

    const response = await POST(request(contactBody(), "203.0.113.29"));

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({
      accepted: true,
      stored: true,
      emailSent: false,
    });
  });
});
