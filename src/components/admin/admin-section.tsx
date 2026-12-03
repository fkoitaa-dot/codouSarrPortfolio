import { useEffect, useMemo, useState } from "react";

import { AdminRecordForm } from "@/components/admin/admin-record-form";
import {
  adminSupabaseError,
  type AdminField,
  type AdminRecord,
} from "@/components/admin/admin-record-utils";
import { AdminMaintenanceSection } from "@/components/admin/admin-maintenance";
import { AdminProfileSection } from "@/components/admin/admin-profile";
import { getAdminSupabaseClient } from "@/lib/admin/supabase";
import type { AdminSection } from "@/components/admin/admin-shell";

import "./admin-manager.css";

type DataSection = Exclude<AdminSection, "dashboard" | "messages" | "profile" | "maintenance">;

type DataSectionConfig = {
  table: string;
  primaryKey: string;
  labelField: string;
  orderBy: string;
  fields: AdminField[];
  publishedField?: string;
  privateTable?: string;
  privateForeignKey?: string;
  privateFields?: AdminField[];
  singleton?: boolean;
};

const imageMimeTypes = ["image/jpeg", "image/png", "image/webp"];
const imageAccept = imageMimeTypes.join(",");
const documentMimeTypes = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "image/jpeg",
  "image/png",
];
const documentAccept = documentMimeTypes.join(",");
const maximumUploadBytes = 10 * 1024 * 1024;
const uuid = () => crypto.randomUUID();

const projectImageUpload = (append = false): NonNullable<AdminField["upload"]> => ({
  bucket: "coco-project-images-private",
  folder: (recordId) => `projects/${recordId}`,
  accept: imageAccept,
  mimeTypes: imageMimeTypes,
  maxBytes: maximumUploadBytes,
  privateMedia: true,
  append,
});

const contentSections: Record<DataSection, DataSectionConfig> = {
  projects: {
    table: "projects",
    primaryKey: "id",
    labelField: "title",
    orderBy: "sort_order",
    publishedField: "published",
    fields: [
      { key: "title", label: "Titre", type: "text", required: true, maxLength: 240 },
      { key: "slug", label: "Slug de l’URL", type: "text", required: true, maxLength: 180 },
      { key: "category", label: "Catégorie", type: "text" },
      { key: "short_description", label: "Description courte", type: "textarea", wide: true },
      { key: "description", label: "Description", type: "textarea", wide: true },
      { key: "context", label: "Contexte", type: "textarea", wide: true },
      { key: "target_audience", label: "Public cible", type: "textarea", wide: true },
      {
        key: "cover_image",
        label: "Image de couverture (URL ou chemin Supabase)",
        type: "text",
        wide: true,
        upload: projectImageUpload(),
      },
      {
        key: "gallery",
        label: "Galerie (un chemin par ligne)",
        type: "lines",
        wide: true,
        upload: projectImageUpload(true),
      },
      {
        key: "source_details",
        label: "Détails complémentaires (JSON)",
        type: "json",
        wide: true,
        nullable: false,
        help: "Les détails déjà enregistrés restent visibles ici; conservez un objet JSON valide.",
      },
      { key: "published", label: "Publié", type: "checkbox" },
      { key: "sort_order", label: "Ordre d’affichage", type: "number", nullable: false },
    ],
  },
  skills: {
    table: "skills",
    primaryKey: "id",
    labelField: "name",
    orderBy: "sort_order",
    publishedField: "published",
    fields: [
      { key: "name", label: "Nom", type: "text", required: true, maxLength: 160 },
      { key: "category", label: "Catégorie", type: "text", maxLength: 120 },
      { key: "description", label: "Description", type: "textarea", wide: true, maxLength: 2000 },
      {
        key: "icon",
        label: "Icône",
        type: "select",
        options: [
          { value: "", label: "Aucune" },
          { value: "communication", label: "Communication" },
          { value: "design", label: "Design" },
          { value: "video", label: "Vidéo" },
          { value: "ui", label: "UI" },
          { value: "ux", label: "UX" },
          { value: "project", label: "Projet" },
          { value: "code", label: "Code" },
        ],
      },
      { key: "level", label: "Niveau (0–100)", type: "number" },
      { key: "published", label: "Publié", type: "checkbox" },
      { key: "sort_order", label: "Ordre d’affichage", type: "number", nullable: false },
    ],
  },
  experiences: {
    table: "experiences",
    primaryKey: "id",
    labelField: "title",
    orderBy: "sort_order",
    publishedField: "published",
    fields: [
      { key: "title", label: "Intitulé", type: "text", required: true, maxLength: 160 },
      { key: "organization", label: "Organisation", type: "text", maxLength: 200 },
      { key: "location", label: "Lieu", type: "text", maxLength: 200 },
      { key: "description", label: "Description", type: "textarea", wide: true },
      { key: "start_date", label: "Date de début", type: "date" },
      { key: "end_date", label: "Date de fin", type: "date" },
      {
        key: "kind",
        label: "Type",
        type: "select",
        options: [
          { value: "experience", label: "Expérience" },
          { value: "formation", label: "Formation" },
        ],
      },
      { key: "published", label: "Publié", type: "checkbox" },
      { key: "sort_order", label: "Ordre d’affichage", type: "number", nullable: false },
    ],
  },
  certifications: {
    table: "certifications",
    primaryKey: "id",
    labelField: "name",
    orderBy: "sort_order",
    publishedField: "published",
    privateTable: "certification_private",
    privateForeignKey: "certification_id",
    fields: [
      { key: "name", label: "Nom (français)", type: "text", required: true, maxLength: 240 },
      { key: "name_en", label: "Nom (anglais)", type: "text", maxLength: 240 },
      { key: "issuer", label: "Organisme (français)", type: "text", maxLength: 240 },
      { key: "issuer_en", label: "Organisme (anglais)", type: "text", maxLength: 240 },
      { key: "description", label: "Description (français)", type: "textarea", wide: true },
      { key: "description_en", label: "Description (anglais)", type: "textarea", wide: true },
      { key: "obtained_on", label: "Date d’obtention", type: "date" },
      { key: "expires_on", label: "Date d’expiration", type: "date" },
      { key: "verification_url", label: "Lien de vérification HTTPS", type: "text", wide: true },
      { key: "published", label: "Publié", type: "checkbox" },
      { key: "sort_order", label: "Ordre d’affichage", type: "number", nullable: false },
    ],
    privateFields: [
      { key: "credential_id", label: "Identifiant du justificatif", type: "text" },
      {
        key: "document_path",
        label: "Document justificatif (chemin)",
        type: "text",
        wide: true,
        upload: {
          bucket: "coco-certification-documents",
          folder: (recordId) => `certifications/${recordId}`,
          accept: `${imageAccept},application/pdf`,
          mimeTypes: ["application/pdf", ...imageMimeTypes],
          maxBytes: maximumUploadBytes,
          metadataFields: {
            name: "document_name",
            size: "document_size_bytes",
            mimeType: "document_mime_type",
          },
        },
      },
      { key: "document_name", label: "Nom du fichier", type: "text" },
      { key: "document_size_bytes", label: "Taille (octets)", type: "number" },
      { key: "document_mime_type", label: "Type MIME", type: "text" },
      { key: "document_is_public", label: "Document accessible publiquement", type: "checkbox" },
    ],
  },
  "learning-resources": {
    table: "personal_learning_resources",
    primaryKey: "id",
    labelField: "title",
    orderBy: "added_on",
    fields: [
      { key: "title", label: "Titre", type: "text", required: true, maxLength: 240 },
      { key: "description", label: "Description", type: "textarea", wide: true },
      {
        key: "resource_type",
        label: "Type de ressource",
        type: "select",
        required: true,
        options: [
          { value: "file", label: "Fichier" },
          { value: "youtube", label: "YouTube" },
          { value: "article", label: "Article" },
          { value: "tutorial", label: "Tutoriel" },
          { value: "training_platform", label: "Plateforme de formation" },
          { value: "website", label: "Site web" },
          { value: "other", label: "Autre" },
        ],
      },
      { key: "external_url", label: "Lien HTTPS", type: "text", wide: true },
      { key: "module_name", label: "Module", type: "text" },
      { key: "topic", label: "Sujet", type: "text" },
      { key: "skill", label: "Compétence associée", type: "text" },
      { key: "added_on", label: "Date d’ajout", type: "date", nullable: false },
      { key: "personal_notes", label: "Notes personnelles", type: "textarea", wide: true },
      {
        key: "file_path",
        label: "Fichier privé (chemin)",
        type: "text",
        wide: true,
        upload: {
          bucket: "coco-learning-resources",
          folder: (recordId) => `resources/${recordId}`,
          accept: documentAccept,
          mimeTypes: documentMimeTypes,
          maxBytes: maximumUploadBytes,
          setValues: { resource_type: "file", external_url: "" },
          metadataFields: {
            name: "file_name",
            size: "file_size_bytes",
            mimeType: "file_mime_type",
          },
        },
      },
      { key: "file_name", label: "Nom du fichier", type: "text" },
      { key: "file_size_bytes", label: "Taille (octets)", type: "number" },
      { key: "file_mime_type", label: "Type MIME", type: "text" },
    ],
  },
  settings: {
    table: "site_settings",
    primaryKey: "singleton",
    labelField: "site_name_fr",
    orderBy: "singleton",
    singleton: true,
    fields: [
      { key: "site_name_fr", label: "Nom du site (français)", type: "text", maxLength: 160 },
      { key: "site_name_en", label: "Nom du site (anglais)", type: "text", maxLength: 160 },
      {
        key: "logo_url",
        label: "Logo (URL ou chemin)",
        type: "text",
        upload: {
          bucket: "coco-profile-images",
          folder: () => "profiles",
          accept: imageAccept,
          mimeTypes: imageMimeTypes,
          maxBytes: maximumUploadBytes,
          publicUrl: true,
        },
      },
      {
        key: "favicon_url",
        label: "Favicon (URL ou chemin)",
        type: "text",
        upload: {
          bucket: "coco-profile-images",
          folder: () => "profiles",
          accept: imageAccept,
          mimeTypes: imageMimeTypes,
          maxBytes: maximumUploadBytes,
          publicUrl: true,
        },
      },
      {
        key: "general_info_fr",
        label: "Informations générales (français)",
        type: "textarea",
        wide: true,
      },
      {
        key: "general_info_en",
        label: "Informations générales (anglais)",
        type: "textarea",
        wide: true,
      },
      {
        key: "available_languages",
        label: "Langues disponibles (une par ligne)",
        type: "lines",
        nullable: false,
      },
      { key: "seo_title_fr", label: "Titre SEO (français)", type: "text", maxLength: 180 },
      { key: "seo_title_en", label: "Titre SEO (anglais)", type: "text", maxLength: 180 },
      {
        key: "seo_description_fr",
        label: "Description SEO (français)",
        type: "textarea",
        wide: true,
      },
      {
        key: "seo_description_en",
        label: "Description SEO (anglais)",
        type: "textarea",
        wide: true,
      },
      {
        key: "og_image_url",
        label: "Image Open Graph (URL ou chemin)",
        type: "text",
        wide: true,
        upload: {
          bucket: "coco-profile-images",
          folder: () => "profiles",
          accept: imageAccept,
          mimeTypes: imageMimeTypes,
          maxBytes: maximumUploadBytes,
          publicUrl: true,
        },
      },
      {
        key: "social_links",
        label: "Réseaux sociaux (JSON)",
        type: "json",
        wide: true,
        help: "Modifiez uniquement les liens que vous souhaitez conserver.",
      },
      {
        key: "default_theme",
        label: "Thème par défaut",
        type: "select",
        required: true,
        nullable: false,
        options: [
          { value: "light", label: "Clair" },
          { value: "dark", label: "Sombre" },
        ],
      },
    ],
  },
};

function isDataSection(section: AdminSection): section is DataSection {
  return section in contentSections;
}

export function AdminSectionContent({ section }: { section: AdminSection }) {
  if (section === "dashboard") return <Dashboard />;
  if (section === "messages") return <MessagesManager />;
  if (section === "profile") return <AdminProfileSection />;
  if (section === "maintenance") return <AdminMaintenanceSection />;
  if (!isDataSection(section)) {
    return (
      <p className="admin-notice" role="alert">
        Cette rubrique n’est pas disponible.
      </p>
    );
  }
  return <DataManager section={section} config={contentSections[section]} />;
}

function Dashboard() {
  const supabase = getAdminSupabaseClient();
  const [counts, setCounts] = useState<Record<string, number | null>>({
    projects: null,
    skills: null,
    experiences: null,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadCounts() {
      const tables = ["projects", "skills", "experiences"];
      const results = await Promise.all(
        tables.map((table) => supabase.from(table).select("id", { count: "exact", head: true })),
      );
      const nextCounts: Record<string, number | null> = {};
      let failed = false;
      results.forEach((result, index) => {
        const table = tables[index];
        if (result.error) {
          failed = true;
          console.error(
            `Unable to load ${table} count for the Vite admin dashboard.`,
            result.error,
          );
        }
        if (table) nextCounts[table] = result.error ? null : (result.count ?? 0);
      });
      if (active) {
        setCounts(nextCounts);
        setLoadError(failed ? "Certains compteurs n’ont pas pu être chargés." : "");
        setLoading(false);
      }
    }

    void loadCounts().catch((error: unknown) => {
      console.error("Unable to load Vite admin dashboard counts.", error);
      if (active) {
        setLoadError("Les compteurs n’ont pas pu être chargés.");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [supabase]);

  const stats = [
    { label: "Projets", key: "projects", href: "/admin/projects" },
    { label: "Compétences", key: "skills", href: "/admin/skills" },
    { label: "Expériences", key: "experiences", href: "/admin/experiences" },
  ];
  const shortcuts = [
    ["Profil", "/admin/profile"],
    ["Certifications et attestations", "/admin/certifications"],
    ["Cours et ressources", "/admin/learning-resources"],
    ["Messages", "/admin/messages"],
    ["Paramètres du site", "/admin/site-settings"],
    ["Maintenance", "/admin/maintenance"],
  ];

  return (
    <div className="admin-manager">
      {loadError ? (
        <p className="admin-notice" role="alert">
          {loadError}
        </p>
      ) : null}
      <section className="admin-stat-grid" aria-label="Indicateurs du portfolio">
        {stats.map((stat) => (
          <a className="admin-panel" href={stat.href} key={stat.key}>
            <p>{stat.label}</p>
            <strong className="text-3xl">{loading ? "…" : (counts[stat.key] ?? "—")}</strong>
          </a>
        ))}
      </section>
      <section className="admin-panel">
        <h2>Accès aux contenus</h2>
        <div className="admin-shortcut-grid mt-4">
          {shortcuts.map(([label, href]) => (
            <a className="admin-button" href={href} key={href}>
              {label}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

function MessagesManager() {
  const supabase = getAdminSupabaseClient();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  useEffect(() => {
    let active = true;
    async function loadMessages() {
      setLoading(true);
      const { data, error } = await supabase
        .from("contact_messages")
        .select("id, name, email, subject, message, is_read, created_at")
        .order("created_at", { ascending: false });
      if (error) {
        console.error("Unable to load contact messages in the Vite admin area.", error);
        if (active) {
          setFeedback({
            type: "error",
            message: adminSupabaseError("Les messages n’ont pas pu être chargés", error),
          });
          setLoading(false);
        }
        return;
      }
      if (active) {
        setMessages((data ?? []) as ContactMessage[]);
        setFeedback(null);
        setLoading(false);
      }
    }

    void loadMessages().catch((error: unknown) => {
      console.error("Unable to load contact messages in the Vite admin area.", error);
      if (active) {
        setFeedback({ type: "error", message: "Les messages n’ont pas pu être chargés." });
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [supabase]);

  async function changeReadStatus(message: ContactMessage) {
    setPendingId(message.id);
    setFeedback(null);
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .update({ is_read: !message.is_read })
        .eq("id", message.id)
        .select("id")
        .maybeSingle();
      if (error || !data) {
        console.error("Unable to update contact message read status.", error);
        setFeedback({
          type: "error",
          message: adminSupabaseError("Le statut du message n’a pas pu être modifié", error),
        });
      } else {
        setMessages((current) =>
          current.map((item) =>
            item.id === message.id ? { ...item, is_read: !message.is_read } : item,
          ),
        );
        setFeedback({
          type: "success",
          message: message.is_read ? "Message marqué comme non lu." : "Message marqué comme lu.",
        });
      }
    } catch (error) {
      console.error("Unable to update contact message read status.", error);
      setFeedback({ type: "error", message: "Le statut du message n’a pas pu être modifié." });
    } finally {
      setPendingId(null);
    }
  }

  async function deleteMessage(message: ContactMessage) {
    if (!window.confirm(`Supprimer le message de ${message.name} ?`)) return;
    setPendingId(message.id);
    setFeedback(null);
    try {
      const { data, error } = await supabase
        .from("contact_messages")
        .delete()
        .eq("id", message.id)
        .select("id")
        .maybeSingle();
      if (error || !data) {
        console.error("Unable to delete contact message.", error);
        setFeedback({
          type: "error",
          message: adminSupabaseError("Le message n’a pas pu être supprimé", error),
        });
      } else {
        setMessages((current) => current.filter((item) => item.id !== message.id));
        setFeedback({ type: "success", message: "Message supprimé." });
      }
    } catch (error) {
      console.error("Unable to delete contact message.", error);
      setFeedback({ type: "error", message: "Le message n’a pas pu être supprimé." });
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="admin-manager">
      {feedback ? (
        <p
          className={feedback.type === "error" ? "admin-notice" : "admin-success"}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      ) : null}
      {loading ? <p role="status">Chargement des messages…</p> : null}
      {!loading && messages.length === 0 ? (
        <section className="admin-panel" role="status">
          Aucun message reçu pour le moment.
        </section>
      ) : null}
      <div className="admin-message-list">
        {messages.map((message) => (
          <article className="admin-panel" key={message.id}>
            <div className="admin-toolbar">
              <span className="font-semibold">{message.is_read ? "Lu" : "Non lu"}</span>
              <time dateTime={message.created_at}>
                {new Intl.DateTimeFormat("fr-FR", {
                  dateStyle: "long",
                  timeStyle: "short",
                  timeZone: "Africa/Dakar",
                }).format(new Date(message.created_at))}
              </time>
            </div>
            <h2 className="mt-3 text-lg font-semibold">{message.subject}</h2>
            <p>
              {message.name} · <a href={`mailto:${message.email}`}>{message.email}</a>
            </p>
            <p className="admin-message-body mt-4">{message.message}</p>
            <div className="admin-actions">
              <button
                type="button"
                className="admin-button"
                disabled={pendingId !== null}
                onClick={() => void changeReadStatus(message)}
              >
                {pendingId === message.id
                  ? "Enregistrement…"
                  : message.is_read
                    ? "Marquer non lu"
                    : "Marquer lu"}
              </button>
              <button
                type="button"
                className="admin-button admin-button-danger"
                disabled={pendingId !== null}
                onClick={() => void deleteMessage(message)}
              >
                {pendingId === message.id ? "Enregistrement…" : "Supprimer"}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function DataManager({ section, config }: { section: DataSection; config: DataSectionConfig }) {
  const supabase = getAdminSupabaseClient();
  const [records, setRecords] = useState<AdminRecord[]>([]);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [draft, setDraft] = useState<AdminRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [reloadToken, setReloadToken] = useState(0);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadRecords() {
      setLoading(true);
      setLoadError("");
      const result = config.singleton
        ? await supabase.from(config.table).select("*").eq(config.primaryKey, true)
        : await supabase.from(config.table).select("*").order(config.orderBy, { ascending: true });

      if (result.error) {
        console.error(`Unable to load ${config.table} for the Vite admin area.`, result.error);
        if (active) {
          setLoadError(adminSupabaseError("Les données n’ont pas pu être chargées", result.error));
          setLoading(false);
        }
        return;
      }

      let loadedRecords = (result.data ?? []) as AdminRecord[];
      if (config.privateTable && config.privateForeignKey) {
        const { data: privateRows, error: privateError } = await supabase
          .from(config.privateTable)
          .select("*");
        if (privateError) {
          console.error(`Unable to load private ${config.privateTable} data.`, privateError);
          if (active) {
            setLoadError(
              adminSupabaseError(
                "Les informations privées n’ont pas pu être chargées",
                privateError,
              ),
            );
            setLoading(false);
          }
          return;
        }
        const foreignKey = config.privateForeignKey;
        const privateById = new Map(
          ((privateRows ?? []) as AdminRecord[]).map((row) => [String(row[foreignKey]), row]),
        );
        loadedRecords = loadedRecords.map((record) => ({
          ...record,
          ...(privateById.get(String(record[config.primaryKey])) ?? {}),
        }));
      }

      if (active) {
        setRecords(loadedRecords);
        setSelectedKey((current) => {
          if (current && loadedRecords.some((row) => String(row[config.primaryKey]) === current)) {
            return current;
          }
          return config.singleton && loadedRecords[0]
            ? String(loadedRecords[0][config.primaryKey])
            : null;
        });
        setLoading(false);
      }
    }

    void loadRecords().catch((error: unknown) => {
      console.error(`Unable to load ${config.table} for the Vite admin area.`, error);
      if (active) {
        setLoadError("Les données n’ont pas pu être chargées.");
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [config, reloadToken, supabase]);

  const selectedRecord = useMemo(
    () =>
      draft ??
      records.find((row) => String(row[config.primaryKey]) === selectedKey) ??
      (config.singleton ? (records[0] ?? null) : null),
    [config.primaryKey, config.singleton, draft, records, selectedKey],
  );
  const fields = useMemo(
    () => [...config.fields, ...(config.privateFields ?? [])],
    [config.fields, config.privateFields],
  );
  const selectedId = selectedRecord ? String(selectedRecord[config.primaryKey]) : "";

  function startNewRecord() {
    const newRecord: AdminRecord = { [config.primaryKey]: config.singleton ? true : uuid() };
    for (const field of fields) {
      if (field.type === "checkbox") newRecord[field.key] = false;
      if (field.key === "sort_order") newRecord[field.key] = 0;
      if (field.key === "published") newRecord[field.key] = false;
      if (field.key === "source_details" || field.key === "social_links") {
        newRecord[field.key] = {};
      }
      if (field.key === "resource_type") newRecord[field.key] = "article";
      if (field.key === "added_on") newRecord[field.key] = new Date().toISOString().slice(0, 10);
    }
    setDraft(newRecord);
    setSelectedKey(null);
    setFeedback("");
  }

  async function saveRecord(parsed: AdminRecord) {
    if (!selectedRecord) throw new Error("Aucun enregistrement n’est sélectionné.");
    setPending(true);
    setFeedback("");
    try {
      const mainData = Object.fromEntries(
        config.fields.map((field) => [field.key, parsed[field.key] ?? null]),
      );
      const isNew =
        !config.singleton && !records.some((row) => String(row[config.primaryKey]) === selectedId);
      const writeResult = isNew
        ? await supabase
            .from(config.table)
            .insert({
              ...mainData,
              [config.primaryKey]: selectedId,
              ...(config.publishedField
                ? { [config.publishedField]: parsed[config.publishedField] === true }
                : {}),
            })
            .select(config.primaryKey)
            .maybeSingle()
        : await supabase
            .from(config.table)
            .update(mainData)
            .eq(config.primaryKey, selectedRecord[config.primaryKey])
            .select(config.primaryKey)
            .maybeSingle();

      if (writeResult.error || !writeResult.data) {
        console.error(`Unable to save ${config.table} in the Vite admin area.`, writeResult.error);
        throw new Error(adminSupabaseError("L’enregistrement a échoué", writeResult.error));
      }

      if (config.privateTable && config.privateForeignKey && config.privateFields?.length) {
        const privateData = Object.fromEntries(
          config.privateFields.map((field) => [field.key, parsed[field.key] ?? null]),
        );
        const { error } = await supabase
          .from(config.privateTable)
          .upsert(
            { ...privateData, [config.privateForeignKey]: selectedId },
            { onConflict: config.privateForeignKey },
          );
        if (error) {
          console.error(`Unable to save private ${config.privateTable} data.`, error);
          setReloadToken((value) => value + 1);
          throw new Error(
            `La fiche est enregistrée, mais les informations privées n’ont pas été enregistrées${error.code ? ` (code Supabase ${error.code})` : ""}.`,
          );
        }
      }

      setSelectedKey(selectedId);
      setDraft(null);
      setFeedback("Enregistrement effectué.");
      setReloadToken((value) => value + 1);
    } finally {
      setPending(false);
    }
  }

  async function togglePublication(record: AdminRecord) {
    if (!config.publishedField) return;
    setPending(true);
    setFeedback("");
    const currentlyPublished = record[config.publishedField] === true;
    try {
      const { data, error } = await supabase
        .from(config.table)
        .update({ [config.publishedField]: !currentlyPublished })
        .eq(config.primaryKey, record[config.primaryKey])
        .select(config.primaryKey)
        .maybeSingle();
      if (error || !data) {
        console.error(`Unable to change publication state for ${config.table}.`, error);
        setFeedback(adminSupabaseError("Le statut de publication n’a pas pu être modifié", error));
      } else {
        setFeedback(currentlyPublished ? "Contenu dépublié." : "Contenu publié.");
        setReloadToken((value) => value + 1);
      }
    } catch (error) {
      console.error(`Unable to change publication state for ${config.table}.`, error);
      setFeedback("Le statut de publication n’a pas pu être modifié.");
    } finally {
      setPending(false);
    }
  }

  async function deleteRecord(record: AdminRecord) {
    const label = String(record[config.labelField] ?? "cet élément");
    if (!window.confirm(`Supprimer « ${label} » ?`)) return;
    setPending(true);
    setFeedback("");
    try {
      const { data, error } = await supabase
        .from(config.table)
        .delete()
        .eq(config.primaryKey, record[config.primaryKey])
        .select(config.primaryKey)
        .maybeSingle();
      if (error || !data) {
        console.error(`Unable to delete ${config.table} record.`, error);
        setFeedback(adminSupabaseError("La suppression a échoué", error));
      } else {
        setSelectedKey(null);
        setDraft(null);
        setFeedback("Élément supprimé. Les fichiers Storage associés ne sont pas supprimés.");
        setReloadToken((value) => value + 1);
      }
    } catch (error) {
      console.error(`Unable to delete ${config.table} record.`, error);
      setFeedback("La suppression a échoué.");
    } finally {
      setPending(false);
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
        <p className="admin-success" role="status">
          {feedback}
        </p>
      ) : null}
      <div className="admin-record-layout">
        <section className="admin-panel">
          <div className="admin-toolbar">
            <h2>{config.singleton ? "Paramètres enregistrés" : "Éléments enregistrés"}</h2>
            {!config.singleton ? (
              <button
                type="button"
                className="admin-button admin-button-primary"
                onClick={startNewRecord}
              >
                Ajouter
              </button>
            ) : null}
          </div>
          {loading ? <p role="status">Chargement…</p> : null}
          {!loading && !loadError && records.length === 0 ? (
            <p className="admin-help" role="status">
              Aucun élément enregistré.
            </p>
          ) : null}
          <div className="admin-record-list mt-4">
            {records.map((record) => {
              const recordKey = String(record[config.primaryKey]);
              const published = config.publishedField && record[config.publishedField] === true;
              return (
                <div key={recordKey} className="grid gap-2">
                  <button
                    type="button"
                    className="admin-record-button"
                    data-selected={selectedKey === recordKey && !draft}
                    onClick={() => {
                      setSelectedKey(recordKey);
                      setDraft(null);
                      setFeedback("");
                    }}
                  >
                    <span className="admin-record-title">
                      {String(record[config.labelField] ?? "Sans titre")}
                    </span>
                    <span className="admin-record-meta">
                      {config.publishedField ? (published ? "Publié" : "Brouillon") : config.table}
                    </span>
                  </button>
                  {config.publishedField ? (
                    <button
                      type="button"
                      className="admin-button"
                      disabled={pending}
                      onClick={() => void togglePublication(record)}
                    >
                      {published ? "Dépublier" : "Publier"}
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        <section className="admin-panel">
          {!selectedRecord ? (
            <div>
              <h2>{config.singleton ? "Paramètres du site" : "Sélectionnez un élément"}</h2>
              {config.singleton && !loading && !loadError ? (
                <p className="admin-notice" role="alert">
                  Aucun enregistrement de paramètres n’est disponible. Vérifiez le schéma et les
                  droits Supabase; aucun paramètre n’a été créé automatiquement.
                </p>
              ) : null}
            </div>
          ) : (
            <>
              <div className="admin-toolbar">
                <h2>
                  {draft
                    ? "Nouvel élément"
                    : `Modifier ${String(selectedRecord[config.labelField] ?? "l’élément")}`}
                </h2>
                {!config.singleton && !draft ? (
                  <button
                    type="button"
                    className="admin-button admin-button-danger"
                    disabled={pending}
                    onClick={() => void deleteRecord(selectedRecord)}
                  >
                    Supprimer
                  </button>
                ) : null}
              </div>
              <AdminRecordForm
                key={`${section}-${selectedId}-${draft ? "new" : "saved"}`}
                fields={fields}
                initial={selectedRecord}
                recordId={selectedId}
                onSave={saveRecord}
                disabled={pending}
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
