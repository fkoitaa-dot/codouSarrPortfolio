import { contactMessageRecordSchema, type ContactMessageRecord } from "../../_lib/contact-messages";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import { AdminShell } from "../components/admin-shell";
import styles from "../admin.module.css";
import { ContactMessagesManager } from "./messages-manager";

export default async function AdminMessagesPage() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("contact_messages")
    .select("id, name, email, subject, message, is_read, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load contact messages for the administrator.", error);
  }

  const parsed = error ? null : contactMessageRecordSchema.array().safeParse(data ?? []);
  if (parsed && !parsed.success) {
    console.error("Supabase returned unexpected contact message data.", parsed.error.issues);
  }

  const messages: ContactMessageRecord[] = parsed?.success && !error ? parsed.data : [];
  const loadError = Boolean(error || (parsed && !parsed.success));

  return (
    <AdminShell
      activeSection="messages"
      title="Messages"
      description="Messages envoyés par les visiteurs depuis le formulaire de contact."
    >
      {loadError ? (
        <p className={styles["notice"]} role="alert">
          Les messages n’ont pas pu être chargés. Vérifiez que la migration de messagerie est
          appliquée et que votre session administrateur est valide.
          {error?.code ? ` Code Supabase : ${error.code}.` : ""}
        </p>
      ) : (
        <ContactMessagesManager messages={messages} />
      )}
    </AdminShell>
  );
}
