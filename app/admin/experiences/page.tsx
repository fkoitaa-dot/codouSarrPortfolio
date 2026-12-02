import { AdminShell } from "../components/admin-shell";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import styles from "../admin.module.css";
import { ExperienceManager } from "./experience-manager";

export default async function AdminExperiencesPage() {
  const supabase = await requireAdmin();
  const { data: experiences, error } = await supabase
    .from("experiences")
    .select(
      "id, title, organization, location, description, start_date, end_date, kind, published, sort_order",
    )
    .order("sort_order", { ascending: true })
    .order("start_date", { ascending: false });

  if (error) {
    console.error("Unable to load experiences for the admin page.", error);
  }

  return (
    <AdminShell
      activeSection="experiences"
      title="Expériences"
      description="Ajoutez, modifiez, publiez ou supprimez les expériences et formations."
    >
      {error ? (
        <p className={styles["notice"]} role="alert">
          Les expériences n’ont pas pu être chargées. Réessayez plus tard.
        </p>
      ) : null}
      {!error ? <ExperienceManager experiences={experiences ?? []} /> : null}
    </AdminShell>
  );
}
