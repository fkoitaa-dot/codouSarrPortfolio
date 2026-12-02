"use server";

import { revalidatePath } from "next/cache";

import { requireAdmin } from "../../_lib/supabase/require-admin.server";

export async function setMaintenanceAction(enabled: boolean, confirmed: boolean) {
  if (typeof enabled !== "boolean" || typeof confirmed !== "boolean") {
    return { status: "error" as const, message: "Valeur de maintenance invalide." };
  }
  if (enabled && !confirmed) {
    return {
      status: "error" as const,
      message: "Confirmez explicitement l’activation du mode maintenance.",
    };
  }

  const supabase = await requireAdmin({ allowCookieWrites: true });
  const { data, error } = await supabase
    .from("site_settings")
    .update({ maintenance_enabled: enabled, updated_at: new Date().toISOString() })
    .eq("singleton", true)
    .select("singleton")
    .maybeSingle();

  if (error) {
    console.error("Unable to change maintenance mode.", error);
    return {
      status: "error" as const,
      message: `Le mode maintenance n’a pas été modifié. Vérifiez le schéma et les droits Supabase${error.code ? ` (code ${error.code})` : ""}.`,
    };
  }
  if (!data) {
    return {
      status: "error" as const,
      message:
        "La configuration principale est introuvable. Enregistrez d’abord les paramètres du site.",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin/maintenance");
  return {
    status: "success" as const,
    message: enabled
      ? "Le site public est maintenant en maintenance."
      : "Le site public est de nouveau accessible.",
  };
}
