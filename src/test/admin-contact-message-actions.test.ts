import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock("../../app/_lib/supabase/require-admin.server", () => ({
  requireAdmin: mocks.requireAdmin,
}));

import {
  deleteContactMessage,
  setContactMessageReadStatus,
} from "../../app/admin/messages/actions";

const messageId = "88c0cd47-fcb7-4e51-8ec2-ae1190153c1f";

function createAdminClient(data: unknown = { id: messageId }) {
  const maybeSingle = vi.fn().mockResolvedValue({ data, error: null });
  const select = vi.fn().mockReturnValue({ maybeSingle });
  const eq = vi.fn().mockReturnValue({ select });
  const update = vi.fn().mockReturnValue({ eq });
  const deleteQuery = { eq: vi.fn().mockReturnValue({ select }) };
  const deleteRecord = vi.fn().mockReturnValue(deleteQuery);
  const from = vi.fn(() => ({ update, delete: deleteRecord }));
  mocks.requireAdmin.mockResolvedValue({ from });
  return { from, update, eq, select, deleteRecord, deleteQuery };
}

describe("administrator contact message actions", () => {
  beforeEach(() => {
    mocks.requireAdmin.mockReset();
    mocks.revalidatePath.mockReset();
  });

  it("allows an authenticated administrator to toggle the read state", async () => {
    const { from, update, eq } = createAdminClient();

    const result = await setContactMessageReadStatus(messageId, true);

    expect(result).toEqual({ status: "success", message: "Message marqué comme lu." });
    expect(from).toHaveBeenCalledWith("contact_messages");
    expect(update).toHaveBeenCalledWith({ is_read: true });
    expect(eq).toHaveBeenCalledWith("id", messageId);
    expect(mocks.revalidatePath).toHaveBeenCalledWith("/admin/messages");
  });

  it("deletes only the selected message", async () => {
    const { from, deleteRecord, deleteQuery } = createAdminClient();

    const result = await deleteContactMessage(messageId);

    expect(result).toEqual({ status: "success", message: "Message supprimé." });
    expect(from).toHaveBeenCalledWith("contact_messages");
    expect(deleteRecord).toHaveBeenCalledOnce();
    expect(deleteQuery.eq).toHaveBeenCalledWith("id", messageId);
  });

  it("rejects invalid IDs before requesting an administrator client", async () => {
    const result = await deleteContactMessage("not-a-uuid");

    expect(result.status).toBe("error");
    expect(mocks.requireAdmin).not.toHaveBeenCalled();
  });

  it("does not perform an update when administrator authorization fails", async () => {
    mocks.requireAdmin.mockRejectedValue(new Error("not authorized"));

    await expect(setContactMessageReadStatus(messageId, false)).rejects.toThrow("not authorized");
    expect(mocks.revalidatePath).not.toHaveBeenCalled();
  });
});
