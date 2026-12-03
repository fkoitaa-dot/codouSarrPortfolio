import { useEffect, useState } from "react";

import { AdminRecordForm } from "@/components/admin/admin-record-form";
import {
  adminSupabaseError,
  type AdminField,
  type AdminRecord,
} from "@/components/admin/admin-record-utils";
import { getAdminSupabaseClient } from "@/lib/admin/supabase";

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const profileFields: AdminField[] = [
  { key: "full_name", label: "Nom complet", type: "text", required: true, maxLength: 160 },
  { key: "role", label: "Titre professionnel", type: "text", maxLength: 240 },
  { key: "bio", label: "Présentation", type: "textarea", wide: true, maxLength: 5000 },
  { key: "email", label: "Adresse e-mail publique", type: "text" },
  {
    key: "professional_status",
    label: "Statut professionnel",
    type: "select",
    options: [
      { value: "", label: "Non renseigné" },
      { value: "employed", label: "En poste" },
      { value: "intern", label: "En stage" },
      { value: "available", label: "Disponible" },
      { value: "freelance", label: "Freelance" },
    ],
  },
  { key: "show_professional_status", label: "Afficher le statut professionnel", type: "checkbox" },
  { key: "whatsapp", label: "WhatsApp", type: "text", maxLength: 40 },
  {
    key: "avatar_url",
    label: "Photo de profil (URL ou chemin)",
    type: "text",
    wide: true,
    upload: {
      bucket: "coco-profile-images",
      folder: () => "profiles",
      accept: imageMimeTypes.join(","),
      mimeTypes: imageMimeTypes,
      maxBytes: 10 * 1024 * 1024,
      publicUrl: true,
    },
  },
];

const privateProfileFields: AdminField[] = [
  { key: "location", label: "Lieu (privé)", type: "text", maxLength: 200 },
  {
    key: "cv_url",
    label: "CV privé (chemin)",
    type: "text",
    wide: true,
    upload: {
      bucket: "coco-profile-files-private",
      folder: () => "cvs",
      accept: "application/pdf",
      mimeTypes: ["application/pdf"],
      maxBytes: 10 * 1024 * 1024,
      privateMedia: true,
    },
  },
];

export function AdminProfileSection() {
  const supabase = getAdminSupabaseClient();
  const [record, setRecord] = useState<AdminRecord | null>(null);
  const [recordId, setRecordId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      setLoadError("");
      const { data: profile, error: profileError } = await supabase
        .from("profile")
        .select("*")
        .eq("is_primary", true)
        .maybeSingle();

      if (profileError) {
        console.error("Unable to load primary profile in Vite admin.", profileError);
        if (active) {
          setLoadError(adminSupabaseError("Le profil n’a pas pu être chargé", profileError));
          setLoading(false);
        }
        return;
      }

      const id = profile?.id ? String(profile.id) : crypto.randomUUID();
      let privateProfile: AdminRecord = {};
      if (profile?.id) {
        const { data, error } = await supabase
          .from("profile_private")
          .select("profile_id, location, cv_url")
          .eq("profile_id", profile.id)
          .maybeSingle();
        if (error) {
          console.error("Unable to load private profile fields in Vite admin.", error);
          if (active) {
            setLoadError(
              adminSupabaseError("Les informations privées n’ont pas pu être chargées", error),
            );
            setLoading(false);
          }
          return;
        }
        privateProfile = (data ?? {}) as AdminRecord;
      }

      if (active) {
        setRecordId(id);
        setRecord({
          ...(profile ?? {}),
          ...privateProfile,
          id,
          full_name: profile?.full_name ?? "",
          show_professional_status: profile?.show_professional_status ?? true,
        });
        setLoading(false);
      }
    }

    void loadProfile().catch((error: unknown) => {
      console.error("Unable to load primary profile in Vite admin.", error);
      if (active) {
        setLoadError("Le profil n’a pas pu être chargé.");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [reloadToken, supabase]);

  async function saveProfile(parsed: AdminRecord) {
    if (!record) throw new Error("Le profil n’est pas chargé.");
    setSaving(true);
    setFeedback(null);

    try {
      const publicProfile = Object.fromEntries(
        profileFields.map((field) => [field.key, parsed[field.key] ?? null]),
      );
      const hasExistingProfile = typeof record["created_at"] === "string";
      const profileQuery = hasExistingProfile
        ? supabase
            .from("profile")
            .update(publicProfile)
            .eq("id", recordId)
            .select("id")
            .maybeSingle()
        : supabase
            .from("profile")
            .insert({ ...publicProfile, id: recordId, is_primary: true })
            .select("id")
            .maybeSingle();
      const { data: savedProfile, error: profileError } = await profileQuery;
      if (profileError || !savedProfile) {
        console.error("Unable to save primary profile in Vite admin.", profileError);
        throw new Error(adminSupabaseError("Le profil n’a pas pu être enregistré", profileError));
      }

      const privateProfile = Object.fromEntries(
        privateProfileFields.map((field) => [field.key, parsed[field.key] ?? null]),
      );
      const { error: privateError } = await supabase
        .from("profile_private")
        .upsert({ ...privateProfile, profile_id: recordId }, { onConflict: "profile_id" });
      if (privateError) {
        console.error("Unable to save private profile fields in Vite admin.", privateError);
        setReloadToken((value) => value + 1);
        throw new Error(
          `Le profil public est enregistré, mais les informations privées ne l’ont pas été${privateError.code ? ` (code Supabase ${privateError.code})` : ""}.`,
        );
      }

      setFeedback({ type: "success", message: "Profil enregistré." });
      setReloadToken((value) => value + 1);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="admin-manager">
      {loadError ? (
        <p className="admin-notice" role="alert">
          {loadError}
        </p>
      ) : null}
      {feedback ? (
        <p
          className={feedback.type === "error" ? "admin-notice" : "admin-success"}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      ) : null}
      {loading ? <p role="status">Chargement du profil…</p> : null}
      {!loading && record ? (
        <section className="admin-panel">
          <AdminRecordForm
            key={`profile-${recordId}-${reloadToken}`}
            fields={[...profileFields, ...privateProfileFields]}
            initial={record}
            recordId={recordId}
            onSave={saveProfile}
            disabled={saving}
          />
        </section>
      ) : null}
    </div>
  );
}
