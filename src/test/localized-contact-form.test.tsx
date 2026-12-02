import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  language: "fr" as "fr" | "en",
}));

vi.mock("../../app/_components/preferences-provider", () => ({
  usePreferences: () => ({ language: mocks.language, siteSettings: null }),
}));

import { LocalizedContactForm } from "../../app/_components/localized-contact-form";

function fillFrenchForm() {
  fireEvent.change(screen.getByLabelText(/Votre nom/), { target: { value: "Awa Diop" } });
  fireEvent.change(screen.getByLabelText(/Votre adresse e-mail/), {
    target: { value: "awa@example.com" },
  });
  fireEvent.change(screen.getByLabelText("Sujet *"), { target: { value: "Collaboration" } });
  fireEvent.change(screen.getByLabelText(/Votre message/), {
    target: { value: "Bonjour, je souhaite échanger avec vous." },
  });
}

afterEach(() => {
  mocks.language = "fr";
  vi.unstubAllGlobals();
});

describe("localized public contact form", () => {
  it("sends the validated message to the local endpoint and confirms success", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ accepted: true, stored: true, emailSent: true }), {
        status: 201,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<LocalizedContactForm />);
    fillFrenchForm();

    fireEvent.click(screen.getByRole("button", { name: /Envoyer mon message/ }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Votre message a bien été envoyé. Merci pour votre message !",
      ),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/contact",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Awa Diop",
          email: "awa@example.com",
          subject: "Collaboration",
          message: "Bonjour, je souhaite échanger avec vous.",
          contact_reference: "",
        }),
      }),
    );
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("");
  });

  it("confirms storage but warns when the email notification failed", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ accepted: true, stored: true, emailSent: false }), {
        status: 201,
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(<LocalizedContactForm />);
    fillFrenchForm();

    fireEvent.click(screen.getByRole("button", { name: /Envoyer mon message/ }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Votre message est enregistré dans l’administration, mais l’e-mail de notification n’a pas pu être envoyé.",
      ),
    );
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("");
  });

  it("does not show success or clear the form when the honeypot submission is ignored", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ accepted: true }), { status: 202 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<LocalizedContactForm />);
    fillFrenchForm();
    const honeypot = document.querySelector<HTMLInputElement>('input[name="contact_reference"]');
    if (!honeypot) throw new Error("Contact honeypot field was not rendered.");
    expect(honeypot).toHaveAttribute("autocomplete", "new-password");
    expect(honeypot).toHaveAttribute("tabindex", "-1");
    expect(honeypot.closest("[aria-hidden='true']")).not.toBeNull();
    fireEvent.change(honeypot, { target: { value: "spam.example" } });

    fireEvent.click(screen.getByRole("button", { name: /Envoyer mon message/ }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Votre message n’a pas pu être envoyé. Veuillez réessayer.",
      ),
    );
    expect(
      screen.queryByText("Votre message a bien été envoyé. Merci pour votre message !"),
    ).toBeNull();
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("Awa Diop");
    expect(screen.getByLabelText(/Votre message/)).toHaveValue(
      "Bonjour, je souhaite échanger avec vous.",
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/contact",
      expect.objectContaining({
        body: expect.stringContaining('"contact_reference":"spam.example"'),
      }),
    );
  });

  it("keeps the form values and explains service unavailability for HTTP 503", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ error: "service unavailable" }), { status: 503 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    render(<LocalizedContactForm />);
    fillFrenchForm();

    fireEvent.click(screen.getByRole("button", { name: /Envoyer mon message/ }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Le service de messagerie est temporairement indisponible.",
      ),
    );
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("Awa Diop");
    expect(screen.getByLabelText(/Votre adresse e-mail/)).toHaveValue("awa@example.com");
    expect(screen.getByLabelText("Sujet *")).toHaveValue("Collaboration");
    expect(screen.getByLabelText(/Votre message/)).toHaveValue(
      "Bonjour, je souhaite échanger avec vous.",
    );
  });

  it("keeps the form values and reports server rate limiting", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(JSON.stringify({ error: "rate limited" }), { status: 429 }));
    vi.stubGlobal("fetch", fetchMock);
    render(<LocalizedContactForm />);
    fillFrenchForm();

    fireEvent.click(screen.getByRole("button", { name: /Envoyer mon message/ }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Trop de tentatives. Veuillez patienter quelques minutes avant de réessayer.",
      ),
    );
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("Awa Diop");
  });
});
