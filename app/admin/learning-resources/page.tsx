import { AdminShell } from "../components/admin-shell";
import {
  learningResourceRecordSchema,
  type LearningResourceRecord,
} from "../../_lib/learning-resources";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import styles from "../admin.module.css";
import { LearningResourceManager } from "./resource-manager";

export default async function LearningResourcesPage() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("personal_learning_resources")
    .select(
      "id, title, description, resource_type, external_url, module_name, topic, skill, added_on, personal_notes, file_path, file_name, file_size_bytes, file_mime_type, created_at, updated_at",
    )
    .order("added_on", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Unable to load personal learning resources.", error);
  }

  const parsed = error ? null : learningResourceRecordSchema.array().safeParse(data ?? []);
  if (parsed && !parsed.success) {
    console.error(
      "Supabase returned unexpected personal learning resource data.",
      parsed.error.issues,
    );
  }

  const resources: LearningResourceRecord[] = parsed?.success && !error ? parsed.data : [];
  const loadError = Boolean(error || (parsed && !parsed.success));

  return (
    <AdminShell
      activeSection="learning-resources"
      title="Cours et ressources pédagogiques"
      description="Votre bibliothèque personnelle de supports, liens et notes de formation. Ces ressources restent privées."
    >
      {loadError ? (
        <p className={styles["notice"]} role="alert">
          La bibliothèque n’a pas pu être chargée. Vérifiez que la migration des ressources
          pédagogiques est appliquée et que votre session administrateur est valide.
          {error?.code ? ` Code Supabase : ${error.code}.` : ""}
        </p>
      ) : (
        <LearningResourceManager resources={resources} />
      )}
    </AdminShell>
  );
}
