"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "../../_lib/supabase/require-admin.server";

function actionError(error: { code?: string }, operation: string) {
  console.error(`Unable to ${operation} a contact message.`, error);
  return {
    status: "error" as const,
    message: `L’opération a échoué. Vérifiez vos droits administrateur${error.code ? ` (code ${error.code})` : ""}.`,
  };
}

function revalidateMessages() {
  revalidatePath("/admin");
  revalidatePath("/admin/messages");
}

export async function setContactMessageReadStatus(messageId: string, isRead: boolean) {
  if (!z.string().uuid().safeParse(messageId).success || typeof isRead !== "boolean") {
    return { status: "error" as const, message: "Les informations du message sont invalides." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("contact_messages")
    .update({ is_read: isRead })
    .eq("id", messageId)
    .select("id")
    .maybeSingle();

  if (error) return actionError(error, "update the read status of");
  if (!data) {
    return {
      status: "error" as const,
      message: "Ce message n’existe plus ou n’est plus accessible.",
    };
  }

  revalidateMessages();
  return {
    status: "success" as const,
    message: isRead ? "Message marqué comme lu." : "Message marqué comme non lu.",
  };
}

export async function deleteContactMessage(messageId: string) {
  if (!z.string().uuid().safeParse(messageId).success) {
    return { status: "error" as const, message: "Identifiant de message invalide." };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("contact_messages")
    .delete()
    .eq("id", messageId)
    .select("id")
    .maybeSingle();

  if (error) return actionError(error, "delete");
  if (!data) {
    return {
      status: "error" as const,
      message: "Ce message n’existe plus ou n’est plus accessible.",
    };
  }

  revalidateMessages();
  return { status: "success" as const, message: "Message supprimé." };
}
