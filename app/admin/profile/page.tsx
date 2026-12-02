import { AdminShell } from "../components/admin-shell";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import styles from "../admin.module.css";
import { ProfileEditor } from "./profile-editor";

function ProfileField({ label, value }: { label: string; value: string | null }) {
  return (
    <div className={styles["definitionCard"]}>
      <span className={styles["definitionLabel"]}>{label}</span>
      <div className={styles["definitionValue"]}>{value || "—"}</div>
    </div>
  );
}

export default async function AdminProfilePage() {
  const supabase = await requireAdmin();
  const { data: profile, error: profileError } = await supabase
    .from("profile")
    .select(
      "id, full_name, role, bio, email, whatsapp, avatar_url, professional_status, show_professional_status, is_primary, updated_at",
    )
    .eq("is_primary", true)
    .maybeSingle();

  const { data: privateProfile, error: privateError } = profile
    ? await supabase
        .from("profile_private")
        .select("location, cv_url, updated_at")
        .eq("profile_id", profile.id)
        .maybeSingle()
    : { data: null, error: null };

  if (profileError) {
    console.error("Unable to load the public profile for the admin page.", profileError);
  }
  if (privateError) {
    console.error("Unable to load the private profile for the admin page.", privateError);
  }

  const hasError = Boolean(profileError || privateError);

  return (
    <AdminShell
      activeSection="profile"
      title="Profil"
      description="Modifiez les informations publiques visibles sur le portfolio."
    >
      {hasError ? (
        <p className={styles["notice"]} role="alert">
          Certaines informations du profil n’ont pas pu être chargées.
        </p>
      ) : null}
      {!profile && !profileError ? (
        <p className={styles["notice"]} role="status">
          Aucune fiche de profil principale n’est enregistrée. Enregistrez le formulaire ci-dessous
          pour en créer une.
        </p>
      ) : null}
      {!profileError ? (
        <ProfileEditor
          profile={profile}
          privateProfile={
            privateProfile
              ? {
                  location: privateProfile.location,
                  cv_url: privateProfile.cv_url,
                }
              : { location: null, cv_url: null }
          }
        />
      ) : null}
      {profile ? (
        <>
          <h2 className={styles["sectionHeading"]}>Informations publiques</h2>
          <div className={styles["definitionGrid"]}>
            <ProfileField label="Nom" value={profile.full_name} />
            <ProfileField label="Fonction" value={profile.role} />
            <ProfileField label="Adresse e-mail" value={profile.email} />
            <ProfileField label="WhatsApp" value={profile.whatsapp} />
            <ProfileField label="Photo de profil" value={profile.avatar_url} />
            <div className={styles["definitionCard"]}>
              <span className={styles["definitionLabel"]}>Présentation</span>
              <div className={styles["definitionText"]}>{profile.bio || "—"}</div>
            </div>
          </div>

          <h2 className={styles["subsectionHeading"]}>Informations privées</h2>
          {privateProfile ? (
            <div className={styles["definitionGrid"]}>
              <ProfileField label="Lieu" value={privateProfile.location} />
              <ProfileField label="CV" value={privateProfile.cv_url} />
            </div>
          ) : (
            <div className={`${styles["panel"]} ${styles["emptyState"]}`}>
              <p>
                {privateError
                  ? "Les informations privées ne sont pas disponibles."
                  : "Aucune information privée n’est enregistrée pour ce profil."}
              </p>
            </div>
          )}
        </>
      ) : null}
    </AdminShell>
  );
}
