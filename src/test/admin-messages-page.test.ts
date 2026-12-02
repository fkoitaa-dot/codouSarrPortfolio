import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
}));

vi.mock("../../app/_lib/supabase/require-admin.server", () => ({
  requireAdmin: mocks.requireAdmin,
}));

import AdminMessagesPage from "../../app/admin/messages/page";

const messageRecord = {
  id: "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f",
  name: "Awa Diop",
  email: "awa@example.com",
  subject: "Collaboration",
  message: "Bonjour.",
  is_read: false,
  created_at: "2026-12-01T10:00:00.000Z",
};

describe("administrator messages page", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
  });

  it("requires an administrator and requests messages from newest to oldest", async () => {
    const query = {
      select: vi.fn(),
      order: vi.fn().mockResolvedValue({ data: [messageRecord], error: null }),
    };
    query.select.mockReturnValue(query);
    const from = vi.fn(() => query);
    mocks.requireAdmin.mockResolvedValue({ from });

    const page = await AdminMessagesPage();

    expect(from).toHaveBeenCalledWith("contact_messages");
    expect(query.order).toHaveBeenCalledWith("created_at", { ascending: false });
    expect(page.props.activeSection).toBe("messages");
    expect(mocks.requireAdmin).toHaveBeenCalledOnce();
  });

  it("does not render a message list when administrator authentication fails", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("not authorized"));

    await expect(AdminMessagesPage()).rejects.toThrow("not authorized");
  });
});
