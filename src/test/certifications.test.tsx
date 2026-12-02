import { render, screen } from "@testing-library/react";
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

import { CertificationsSection } from "../../app/_components/certifications-section";
import {
  getCertificationDocumentError,
  isCertificationDocumentPath,
} from "../../app/_lib/certifications";
import type { PublicCertification } from "../../app/_lib/public-content-types";
import { getPublicPortfolioContent } from "../../app/_lib/supabase/public-content.server";

const certificationId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";

function createQuery(data: unknown, error: unknown = null) {
  const result = { data, error };
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
    in: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue(result),
    then: (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve),
  };
  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.order.mockReturnValue(query);
  query.in.mockReturnValue(query);
  return query;
}

const publicCertification: PublicCertification = {
  id: certificationId,
  name: "Certification de design",
  name_en: "Design certification",
  issuer: "Centre de formation",
  issuer_en: null,
  description: "Description française.",
  description_en: "English description.",
  obtained_on: "2026-03-02",
  expires_on: null,
  verification_url: "https://example.org/verify",
  sort_order: 0,
  document_public: true,
};

describe("certification documents", () => {
  it("accepts supported document formats and rejects oversized or mismatched files", () => {
    expect(
      getCertificationDocumentError({
        name: "certificate.pdf",
        size: 1024,
        type: "application/pdf",
      }),
    ).toBeNull();
    expect(
      getCertificationDocumentError({
        name: "certificate.pdf",
        size: 1024,
        type: "image/png",
      }),
    ).toContain("ne correspond pas");
    expect(
      getCertificationDocumentError({
        name: "certificate.exe",
        size: 1024,
        type: "application/octet-stream",
      }),
    ).toContain("Format non accepté");
    expect(
      getCertificationDocumentError({
        name: "certificate.pdf",
        size: 10 * 1024 * 1024 + 1,
        type: "application/pdf",
      }),
    ).toContain("10 Mo");
  });

  it("accepts only document paths scoped to their certification and MIME type", () => {
    const path = `certifications/${certificationId}/c6fc982d-b923-4b6a-9790-fd9c8ac82a10.pdf`;
    expect(isCertificationDocumentPath(certificationId, path, "application/pdf")).toBe(true);
    expect(isCertificationDocumentPath(certificationId, path, "image/png")).toBe(false);
    expect(
      isCertificationDocumentPath("fa08b74d-46dc-411d-80d5-0c15a9b5bcc6", path, "application/pdf"),
    ).toBe(false);
  });
});

describe("public certifications", () => {
  beforeEach(() => {
    mocks.createSupabaseServerClient.mockReset();
    mocks.createSupabaseServiceClient.mockReset();
  });

  it("loads published certifications without exposing private document paths", async () => {
    const profileQuery = createQuery(null);
    const skillsQuery = createQuery([]);
    const experiencesQuery = createQuery([]);
    const certificationQuery = createQuery([
      {
        id: certificationId,
        name: "Certification de design",
        name_en: "Design certification",
        issuer: "Centre de formation",
        issuer_en: null,
        description: "Description française.",
        description_en: "English description.",
        obtained_on: "2026-03-02",
        expires_on: null,
        verification_url: "https://example.org/verify",
        sort_order: 0,
      },
    ]);
    const serverClient = {
      from: vi.fn((table: string) => {
        if (table === "profile") return profileQuery;
        if (table === "skills") return skillsQuery;
        if (table === "experiences") return experiencesQuery;
        return certificationQuery;
      }),
    };
    const privateQuery = createQuery([
      { certification_id: certificationId, document_is_public: true },
    ]);
    const serviceClient = { from: vi.fn(() => privateQuery) };
    mocks.createSupabaseServerClient.mockResolvedValue(serverClient);
    mocks.createSupabaseServiceClient.mockReturnValue(serviceClient);

    const content = await getPublicPortfolioContent();

    expect(certificationQuery.eq).toHaveBeenCalledWith("published", true);
    expect(content.certifications).toEqual([publicCertification]);
    expect(content.certifications[0]).not.toHaveProperty("document_path");
  });

  it("shows English fields and public links, but omits an empty section", () => {
    const { rerender, container } = render(
      <CertificationsSection certifications={[publicCertification]} language="en" />,
    );

    expect(screen.getByRole("heading", { name: "Design certification" })).toBeInTheDocument();
    expect(screen.getByText("Centre de formation")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View document" })).toHaveAttribute(
      "href",
      `/api/certifications/${certificationId}/document`,
    );
    expect(screen.getByRole("link", { name: "Verify this certification" })).toHaveAttribute(
      "href",
      "https://example.org/verify",
    );

    rerender(<CertificationsSection certifications={[]} language="fr" />);
    expect(container.querySelector("#certifications")).not.toBeInTheDocument();
  });
});
