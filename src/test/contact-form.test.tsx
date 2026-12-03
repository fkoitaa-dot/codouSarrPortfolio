import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/portfolio/contact-form";
import { PreferencesProvider } from "@/components/portfolio/preferences-provider";

function renderContactForm() {
  return render(
    <PreferencesProvider>
      <ContactForm />
    </PreferencesProvider>,
  );
}

function fillContactForm() {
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
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

describe("ContactForm", () => {
  it("sends validated fields to Formspree and clears them after success", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 } as Response);
    vi.stubGlobal("fetch", fetchMock);
    renderContactForm();
    fillContactForm();

    fireEvent.click(screen.getByRole("button", { name: "Envoyer mon message" }));

    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Votre message a bien été envoyé."),
    );
    expect(fetchMock).toHaveBeenCalledWith(
      "https://formspree.io/f/mppdgwgd",
      expect.objectContaining({
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Awa Diop",
          email: "awa@example.com",
          subject: "Collaboration",
          message: "Bonjour, je souhaite échanger avec vous.",
        }),
      }),
    );
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("");
    expect(screen.getByLabelText(/Votre message/)).toHaveValue("");
  });

  it("retains the entered fields and reports a useful error when Formspree rejects the request", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false, status: 422 } as Response);
    vi.stubGlobal("fetch", fetchMock);
    renderContactForm();
    fillContactForm();

    fireEvent.click(screen.getByRole("button", { name: "Envoyer mon message" }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("Votre message n’a pas pu être envoyé."),
    );
    expect(screen.getByLabelText(/Votre nom/)).toHaveValue("Awa Diop");
    expect(screen.getByLabelText(/Votre message/)).toHaveValue(
      "Bonjour, je souhaite échanger avec vous.",
    );
  });

  it("disables the submit button and prevents duplicate submissions while sending", async () => {
    let resolveRequest: (response: Response) => void = () => {};
    const fetchMock = vi.fn().mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveRequest = resolve;
        }),
    );
    vi.stubGlobal("fetch", fetchMock);
    renderContactForm();
    fillContactForm();

    fireEvent.click(screen.getByRole("button", { name: "Envoyer mon message" }));
    const pendingButton = screen.getByRole("button", { name: /Envoi en cours/ });
    fireEvent.click(pendingButton);

    expect(pendingButton).toBeDisabled();
    expect(fetchMock).toHaveBeenCalledTimes(1);

    resolveRequest({ ok: true, status: 200 } as Response);
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("Votre message a bien été envoyé."),
    );
  });
});
