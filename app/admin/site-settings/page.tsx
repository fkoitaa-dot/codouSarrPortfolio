import { AdminShell } from "../components/admin-shell";
import styles from "../admin.module.css";
import type { AdminSiteSettings } from "../../_lib/site-settings";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import { SiteSettingsForm } from "./site-settings-form";

const emptySettings: AdminSiteSettings = {
  site_name_fr: null,
  site_name_en: null,
  logo_url: null,
  favicon_url: null,
  general_info_fr: null,
  general_info_en: null,
  available_languages: ["fr", "en"],
  seo_title_fr: null,
  seo_title_en: null,
  seo_description_fr: null,
  seo_description_en: null,
  og_image_url: null,
  social_links: null,
  default_theme: "light",
  maintenance_enabled: false,
};

const settingsColumns =
  "site_name_fr, site_name_en, logo_url, favicon_url, general_info_fr, general_info_en, available_languages, seo_title_fr, seo_title_en, seo_description_fr, seo_description_en, og_image_url, social_links, default_theme, maintenance_enabled";

export default async function AdminSiteSettingsPage() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("site_settings")
    .select(settingsColumns)
    .eq("singleton", true)
    .maybeSingle();

  if (error) console.error("Unable to load site settings for the admin page.", error);

  const settings = data ? ({ ...emptySettings, ...data } as AdminSiteSettings) : emptySettings;

  return (
    <AdminShell
      activeSection="settings"
      title="Paramètres du site"
      description="Gérez l’identité, l’apparence, les langues et le référencement du portfolio."
    >
      {error ? (
        <p className={styles["notice"]} role="alert">
          Les paramètres n’ont pas pu être chargés. Vérifiez que la table site_settings a été
          appliquée dans Lovable et que ses règles RLS autorisent les administrateurs.
        </p>
      ) : null}
      {!data && !error ? (
        <p className={styles["notice"]} role="status">
          La configuration principale n’est pas encore enregistrée. Les champs restent vides et
          aucun contenu existant ne sera remplacé avant votre enregistrement.
        </p>
      ) : null}
      {!error ? <SiteSettingsForm settings={settings} /> : null}
      <p className={styles["formHelp"]}>
        Les coordonnées et le CV continuent d’être gérés depuis la rubrique Profil.
      </p>
    </AdminShell>
  );
}
