import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  revalidatePath: vi.fn(),
  createSupabaseServerClient: vi.fn(),
  createSupabaseServiceClient: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("../../app/_lib/supabase/require-admin.server", () => ({
  requireAdmin: mocks.requireAdmin,
}));

vi.mock("../../app/_lib/supabase/server.server", () => ({
  createSupabaseServerClient: mocks.createSupabaseServerClient,
}));

vi.mock("../../app/_lib/supabase/service.server", () => ({
  createSupabaseServiceClient: mocks.createSupabaseServiceClient,
}));

import { ProfessionalStatusBadge } from "../../app/_components/professional-status-badge";
import { saveProfileAction } from "../../app/admin/actions";
import { getPublicPortfolioContent } from "../../app/_lib/supabase/public-content.server";

const profileId = "9ac32fa6-9aa4-4d08-9aae-67334ca01346";
const statuses = ["employed", "intern", "available", "freelance"] as const;

function createProfileFormData(status: string, showStatus: "true" | "false" = "true") {
  const formData = new FormData();
  formData.set("id", profileId);
  formData.set("full_name", "Codou Sarr");
  formData.set("role", "Référente digitale polyvalente");
  formData.set("bio", "Présentation existante");
  formData.set("location", "Dakar");
  formData.set("cv_url", "");
  formData.set("email", "codou@example.com");
  formData.set("professional_status", status);
  formData.set("show_professional_status", showStatus);
  formData.set("whatsapp", "+221 77 000 00 00");
  formData.set("avatar_url", "/portrait.png");
  return formData;
}

function mockAdminProfileUpdate(existingCvUrl: string | null = null) {
  const maybeSingle = vi.fn().mockResolvedValue({ data: { id: profileId }, error: null });
  const select = vi.fn().mockReturnValue({ maybeSingle });
  const eq = vi.fn().mockReturnValue({ select });
  const update = vi.fn().mockReturnValue({ eq });
  const upsert = vi.fn().mockResolvedValue({ error: null });
  const privateProfileQuery = {
    select: vi.fn(),
    eq: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue({ data: { cv_url: existingCvUrl }, error: null }),
    upsert,
  };
  privateProfileQuery.select.mockReturnValue(privateProfileQuery);
  privateProfileQuery.eq.mockReturnValue(privateProfileQuery);
  const from = vi.fn((table: string) => (table === "profile" ? { update } : privateProfileQuery));
  mocks.requireAdmin.mockResolvedValue({ from });
  return { update, upsert };
}

function createQueryResult(data: unknown) {
  const result = { data, error: null };
  const query = {
    select: vi.fn(),
    eq: vi.fn(),
    order: vi.fn(),
    maybeSingle: vi.fn().mockResolvedValue(result),
    then: (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve),
  };
  query.select.mockReturnValue(query);
  query.eq.mockReturnValue(query);
  query.order.mockReturnValue(query);
  return query;
}

describe("professional status profile management", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
    mocks.revalidatePath.mockReset();
    mocks.createSupabaseServerClient.mockReset();
    mocks.createSupabaseServiceClient.mockReset();
  });

  it.each(statuses)(
    "saves the %s status without dropping existing profile fields",
    async (status) => {
      const { update } = mockAdminProfileUpdate();

      const result = await saveProfileAction(createProfileFormData(status));

      expect(result.status).toBe("success");
      expect(update).toHaveBeenCalledWith(
        expect.objectContaining({
          full_name: "Codou Sarr",
          role: "Référente digitale polyvalente",
          bio: "Présentation existante",
          email: "codou@example.com",
          whatsapp: "+221 77 000 00 00",
          avatar_url: "/portrait.png",
          professional_status: status,
          show_professional_status: true,
        }),
      );
    },
  );

  it("allows clearing the status and hiding its badge", async () => {
    const { update } = mockAdminProfileUpdate();

    const result = await saveProfileAction(createProfileFormData("", "false"));

    expect(result.status).toBe("success");
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        professional_status: null,
        show_professional_status: false,
      }),
    );
  });

  it("rejects statuses outside the allowed values before writing", async () => {
    const result = await saveProfileAction(createProfileFormData("available-ish"));

    expect(result.status).toBe("error");
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("does not allow a new public URL to be saved as a CV", async () => {
    const { update, upsert } = mockAdminProfileUpdate();
    const formData = createProfileFormData("");
    formData.set("cv_url", "https://example.test/public-cv.pdf");

    const result = await saveProfileAction(formData);

    expect(result.status).toBe("error");
    expect(update).not.toHaveBeenCalled();
    expect(upsert).not.toHaveBeenCalled();
  });
});

describe("public profile status data", () => {
  it("loads the saved status and visibility setting from Supabase", async () => {
    const profileQuery = createQueryResult({
      id: profileId,
      full_name: "Codou Sarr",
      role: "Référente digitale polyvalente",
      bio: "Présentation existante",
      email: null,
      whatsapp: null,
      avatar_url: null,
      professional_status: "freelance",
      show_professional_status: false,
    });
    const skillsQuery = createQueryResult([]);
    const experiencesQuery = createQueryResult([]);
    const serverClient = {
      from: vi.fn((table: string) =>
        table === "profile" ? profileQuery : table === "skills" ? skillsQuery : experiencesQuery,
      ),
    };
    const serviceClient = { from: vi.fn(() => createQueryResult({ cv_url: null })) };
    mocks.createSupabaseServerClient.mockResolvedValue(serverClient);
    mocks.createSupabaseServiceClient.mockReturnValue(serviceClient);

    const content = await getPublicPortfolioContent();

    expect(content.profile).toMatchObject({
      professional_status: "freelance",
      show_professional_status: false,
    });
    expect(profileQuery.select).toHaveBeenCalledWith(
      expect.stringContaining("professional_status, show_professional_status"),
    );
  });
});

describe("public professional status badge", () => {
  const frenchLabels = {
    employed: "En poste",
    intern: "En stage",
    available: "Disponible",
    freelance: "Disponible en freelance",
  } as const;
  const englishLabels = {
    employed: "Employed",
    intern: "Intern",
    available: "Available",
    freelance: "Available for freelance",
  } as const;

  it.each(statuses)("renders %s with French and English labels", (status) => {
    const { rerender } = render(<ProfessionalStatusBadge status={status} show language="fr" />);
    expect(screen.getByRole("status")).toHaveTextContent(frenchLabels[status]);

    rerender(<ProfessionalStatusBadge status={status} show language="en" />);
    expect(screen.getByRole("status")).toHaveTextContent(englishLabels[status]);
  });

  it("does not render a badge when hidden or when no status is selected", () => {
    const { rerender } = render(
      <ProfessionalStatusBadge status="employed" show={false} language="fr" />,
    );
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    rerender(<ProfessionalStatusBadge status={null} show language="en" />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
