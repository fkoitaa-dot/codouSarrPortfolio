import { useEffect, useState } from "react";

import { adminSupabaseError } from "@/components/admin/admin-record-utils";
import { getAdminSupabaseClient } from "@/lib/admin/supabase";

export function AdminMaintenanceSection() {
  const supabase = getAdminSupabaseClient();
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;
    supabase
      .from("site_settings")
      .select("maintenance_enabled")
      .eq("singleton", true)
      .maybeSingle()
      .then(
        (result: {
          data: { maintenance_enabled: boolean } | null;
          error: { code?: string } | null;
        }) => {
          const { data, error } = result;
          if (error) {
            console.error("Unable to load the site maintenance setting.", error);
            if (active) {
              setErrorMessage(
                adminSupabaseError("Le paramètre de maintenance n’a pas pu être chargé", error),
              );
            }
          } else if (!data) {
            if (active) setErrorMessage("Les paramètres du site ne sont pas disponibles.");
          } else if (active) {
            setEnabled(data.maintenance_enabled === true);
          }
          if (active) setLoading(false);
        },
      )
      .catch((error: unknown) => {
        console.error("Unable to load the site maintenance setting.", error);
        if (active) {
          setErrorMessage("Le paramètre de maintenance n’a pas pu être chargé.");
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [supabase]);

  async function toggleMaintenance() {
    setSaving(true);
    setErrorMessage("");
    setSuccessMessage("");
    const nextValue = !enabled;
    try {
      const { data, error } = await supabase
        .from("site_settings")
        .update({ maintenance_enabled: nextValue })
        .eq("singleton", true)
        .select("singleton")
        .maybeSingle();
      if (error || !data) {
        console.error("Unable to save the site maintenance setting.", error);
        setErrorMessage(
          adminSupabaseError("Le paramètre de maintenance n’a pas pu être enregistré", error),
        );
      } else {
        setEnabled(nextValue);
        setSuccessMessage("Le paramètre de maintenance a été enregistré.");
      }
    } catch (error) {
      console.error("Unable to save the site maintenance setting.", error);
      setErrorMessage("Le paramètre de maintenance n’a pas pu être enregistré.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-panel">
      <h2>Mode maintenance</h2>
      <p>
        Enregistre le paramètre maintenance_enabled dans Supabase. L’application publique Vite
        n’applique pas encore ce paramètre à l’affichage des pages.
      </p>
      {errorMessage ? (
        <p className="admin-notice" role="alert">
          {errorMessage}
        </p>
      ) : null}
      {successMessage ? (
        <p className="admin-success" role="status">
          {successMessage}
        </p>
      ) : null}
      <p className="text-lg font-semibold">
        État actuel : {loading ? "Chargement…" : enabled ? "Activé" : "Désactivé"}
      </p>
      <button
        type="button"
        className="admin-button admin-button-primary"
        disabled={loading || saving || Boolean(errorMessage)}
        onClick={() => void toggleMaintenance()}
      >
        {saving
          ? "Enregistrement…"
          : enabled
            ? "Désactiver la maintenance"
            : "Activer la maintenance"}
      </button>
    </section>
  );
}
