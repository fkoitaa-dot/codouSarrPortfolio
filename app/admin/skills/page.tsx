import { AdminShell } from "../components/admin-shell";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import styles from "../admin.module.css";
import { SkillManager } from "./skill-manager";

export default async function AdminSkillsPage() {
  const supabase = await requireAdmin();
  const { data: skills, error } = await supabase
    .from("skills")
    .select("id, name, category, level, description, icon, published, sort_order")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    console.error("Unable to load skills for the admin page.", error);
  }

  return (
    <AdminShell
      activeSection="skills"
      title="Compétences"
      description="Ajoutez, modifiez, publiez ou supprimez les compétences du portfolio."
    >
      {error ? (
        <p className={styles["notice"]} role="alert">
          Les compétences n’ont pas pu être chargées. Réessayez plus tard.
        </p>
      ) : null}
      {!error ? <SkillManager skills={skills ?? []} /> : null}
    </AdminShell>
  );
}
