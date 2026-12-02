import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  unreadCount: 1,
  deleteContactMessage: vi.fn(),
  setContactMessageReadStatus: vi.fn(),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/admin/messages",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

vi.mock("../../app/_lib/supabase/browser", () => ({
  createSupabaseBrowserClient: () => ({
    from: () => {
      const query = {
        select: vi.fn(),
        eq: vi.fn().mockImplementation(async () => ({
          count: mocks.unreadCount,
          error: null,
        })),
      };
      query.select.mockReturnValue(query);
      return query;
    },
    auth: { signOut: vi.fn() },
  }),
}));

vi.mock("../../app/admin/messages/actions", () => ({
  deleteContactMessage: mocks.deleteContactMessage,
  setContactMessageReadStatus: mocks.setContactMessageReadStatus,
}));

import { contactMessagesChangedEvent } from "../../app/_lib/contact-messages";
import { AdminShell } from "../../app/admin/components/admin-shell";
import { ContactMessagesManager } from "../../app/admin/messages/messages-manager";
import type { ContactMessageRecord } from "../../app/_lib/contact-messages";

const message: ContactMessageRecord = {
  id: "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f",
  name: "Awa Diop",
  email: "awa@example.com",
  subject: "Collaboration",
  message: "Bonjour, je souhaite échanger avec vous.",
  is_read: false,
  created_at: "2026-12-01T10:00:00.000Z",
};

function renderAdminMessages(initialMessages = [message]) {
  return render(
    <>
      <AdminShell activeSection="messages" title="Messages">
        <ContactMessagesManager messages={initialMessages} />
      </AdminShell>
    </>,
  );
}

beforeEach(() => {
  mocks.unreadCount = 1;
  mocks.deleteContactMessage.mockReset();
  mocks.setContactMessageReadStatus.mockReset();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("administrator messages interface", () => {
  it("shows unread count and refreshes it when a message is marked read", async () => {
    mocks.setContactMessageReadStatus.mockImplementation(async () => {
      mocks.unreadCount = 0;
      return { status: "success", message: "Message marqué comme lu." };
    });
    renderAdminMessages();

    await waitFor(() => expect(screen.getByLabelText("1 message non lu")).toBeInTheDocument());
    fireEvent.click(screen.getByRole("button", { name: "Marquer lu" }));

    await waitFor(() => expect(screen.getByLabelText("0 messages non lus")).toBeInTheDocument());
    expect(screen.getByText("Lu")).toBeInTheDocument();
    expect(mocks.setContactMessageReadStatus).toHaveBeenCalledWith(message.id, true);
  });

  it("requires confirmation before deleting a message and then shows the empty state", async () => {
    const confirm = vi.fn(() => true);
    vi.stubGlobal("confirm", confirm);
    mocks.deleteContactMessage.mockResolvedValue({
      status: "success",
      message: "Message supprimé.",
    });
    renderAdminMessages();

    fireEvent.click(screen.getByRole("button", { name: "Supprimer" }));

    await waitFor(() =>
      expect(screen.getByText("Aucun message reçu pour le moment.")).toBeInTheDocument(),
    );
    expect(confirm).toHaveBeenCalledWith("Supprimer le message de Awa Diop ?");
    expect(mocks.deleteContactMessage).toHaveBeenCalledWith(message.id);
  });

  it("shows an empty state when no messages have arrived", () => {
    renderAdminMessages([]);

    expect(screen.getByText("Aucun message reçu pour le moment.")).toBeInTheDocument();
  });

  it("provides an administrator-only menu link to messages", async () => {
    renderAdminMessages();

    const messageLink = screen.getByRole("link", { name: /Messages/ });
    expect(messageLink).toHaveAttribute("href", "/admin/messages");
    await waitFor(() => expect(screen.getByLabelText("1 message non lu")).toBeInTheDocument());
    expect(messageLink).toHaveAttribute("aria-current", "page");
  });

  it("provides a same-tab link to the public portfolio", () => {
    renderAdminMessages();

    const publicSiteLink = screen.getByRole("link", { name: "Voir mon site" });
    expect(publicSiteLink).toHaveAttribute("href", "/");
    expect(publicSiteLink).not.toHaveAttribute("target");
  });
});
