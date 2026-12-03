import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";

import { createPrivateAdminMediaUrl, type PrivateMediaRequest } from "@/lib/admin/private-media";
import { getAdminSupabaseClient } from "@/lib/admin/supabase";
import {
  adminSupabaseError,
  getAdminErrorMessage,
  getAdminFieldValues,
  parseAdminFieldValues,
  type AdminField,
  type AdminRecord,
  type FieldValue,
  type FieldValues,
} from "@/components/admin/admin-record-utils";

export function AdminRecordForm({
  fields,
  initial,
  recordId,
  onSave,
  disabled = false,
}: {
  fields: AdminField[];
  initial: AdminRecord;
  recordId: string;
  onSave: (parsed: AdminRecord) => Promise<void>;
  disabled?: boolean;
}) {
  const supabase = getAdminSupabaseClient();
  const createPrivateUrl = useServerFn(createPrivateAdminMediaUrl);
  const [values, setValues] = useState<FieldValues>(() => getAdminFieldValues(fields, initial));
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );
  const [mediaLinks, setMediaLinks] = useState<Record<string, string>>({});

  function updateValue(key: string, value: FieldValue) {
    setValues((current) => ({ ...current, [key]: value }));
    setMediaLinks((current) => {
      if (!(key in current)) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  async function uploadFile(field: AdminField, file: File | undefined) {
    const upload = field.upload;
    if (!upload || !file) return;
    setFeedback(null);

    if (!upload.mimeTypes.includes(file.type)) {
      setFeedback({
        type: "error",
        message: `Type de fichier non autorisé pour « ${field.label} ».`,
      });
      return;
    }
    if (file.size < 1 || file.size > upload.maxBytes) {
      setFeedback({ type: "error", message: "Le fichier doit faire au maximum 10 Mio." });
      return;
    }

    const extensionByMime: Record<string, string> = {
      "application/pdf": "pdf",
      "application/msword": "doc",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
      "application/vnd.ms-powerpoint": "ppt",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
      "application/vnd.ms-excel": "xls",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
      "image/jpeg": "jpg",
      "image/png": "png",
      "image/webp": "webp",
    };
    const extension = extensionByMime[file.type];
    if (!extension) {
      setFeedback({ type: "error", message: "L’extension du fichier n’est pas prise en charge." });
      return;
    }

    try {
      const path = `${upload.folder(recordId)}/${crypto.randomUUID()}.${extension}`;
      const { error } = await supabase.storage.from(upload.bucket).upload(path, file, {
        upsert: false,
        contentType: file.type,
      });
      if (error) {
        console.error(`Unable to upload ${field.key} in the Vite admin area.`, error);
        setFeedback({
          type: "error",
          message: adminSupabaseError("Le téléversement a échoué", error),
        });
        return;
      }

      const storedValue = upload.publicUrl
        ? supabase.storage.from(upload.bucket).getPublicUrl(path).data.publicUrl
        : path;
      setValues((current) => {
        const next = { ...current, ...upload.setValues };
        const existing = typeof current[field.key] === "string" ? current[field.key] : "";
        next[field.key] = upload.append && existing ? `${existing}\n${storedValue}` : storedValue;
        if (upload.metadataFields) {
          next[upload.metadataFields.name] = file.name;
          next[upload.metadataFields.size] = String(file.size);
          next[upload.metadataFields.mimeType] = file.type;
        }
        return next;
      });
      setMediaLinks((current) => ({ ...current, [field.key]: "" }));
      setFeedback({
        type: "success",
        message: "Fichier téléversé. Enregistrez ensuite la fiche pour conserver sa référence.",
      });
    } catch (error) {
      console.error(`Unable to upload ${field.key} in the Vite admin area.`, error);
      setFeedback({
        type: "error",
        message: getAdminErrorMessage(error, "Le téléversement a échoué."),
      });
    }
  }

  async function prepareMediaLink(field: AdminField) {
    const upload = field.upload;
    const raw = values[field.key];
    const path = typeof raw === "string" ? raw.trim() : "";
    if (!upload || !path) return;
    setFeedback(null);

    try {
      if (/^https:\/\//i.test(path)) {
        setMediaLinks((current) => ({ ...current, [field.key]: path }));
        return;
      }
      if (upload.publicUrl) {
        setMediaLinks((current) => ({
          ...current,
          [field.key]: supabase.storage.from(upload.bucket).getPublicUrl(path).data.publicUrl,
        }));
        return;
      }

      let signedUrl: string;
      if (upload.privateMedia) {
        const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
        const accessToken = sessionData.session?.access_token;
        if (sessionError || !accessToken) {
          throw new Error("Une session administrateur valide est nécessaire.");
        }
        const request: PrivateMediaRequest = {
          accessToken,
          bucket: upload.bucket as PrivateMediaRequest["bucket"],
          path,
        };
        signedUrl = await createPrivateUrl({ data: request });
      } else {
        const { data, error } = await supabase.storage
          .from(upload.bucket)
          .createSignedUrl(path, 60);
        if (error || !data?.signedUrl) {
          throw new Error(adminSupabaseError("Le lien temporaire n’a pas pu être créé", error));
        }
        signedUrl = data.signedUrl;
      }

      setMediaLinks((current) => ({ ...current, [field.key]: signedUrl }));
    } catch (error) {
      console.error(`Unable to create an admin file link for ${field.key}.`, error);
      setFeedback({
        type: "error",
        message: getAdminErrorMessage(error, "Le fichier n’a pas pu être ouvert."),
      });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      await onSave(parseAdminFieldValues(fields, values));
      setFeedback({ type: "success", message: "Enregistrement effectué." });
    } catch (error) {
      console.error("Unable to save a Vite admin record.", error);
      setFeedback({
        type: "error",
        message: getAdminErrorMessage(error, "L’enregistrement a échoué."),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="mt-5" onSubmit={(event) => void submit(event)}>
      {feedback ? (
        <p
          className={feedback.type === "error" ? "admin-notice mb-4" : "admin-success mb-4"}
          role={feedback.type === "error" ? "alert" : "status"}
        >
          {feedback.message}
        </p>
      ) : null}
      <div className="admin-form-grid">
        {fields.map((field) => (
          <div className={`admin-field${field.wide ? " admin-field-wide" : ""}`} key={field.key}>
            {field.type === "checkbox" ? (
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={values[field.key] === true}
                  onChange={(event) => updateValue(field.key, event.target.checked)}
                  disabled={disabled || saving}
                />
                <span>{field.label}</span>
              </label>
            ) : (
              <>
                <label htmlFor={`admin-field-${field.key}`}>{field.label}</label>
                {field.type === "textarea" || field.type === "lines" || field.type === "json" ? (
                  <textarea
                    id={`admin-field-${field.key}`}
                    className="admin-textarea"
                    rows={field.type === "json" || field.type === "lines" ? 6 : undefined}
                    value={String(values[field.key] ?? "")}
                    required={field.required}
                    maxLength={field.maxLength}
                    onChange={(event) => updateValue(field.key, event.target.value)}
                    disabled={disabled || saving}
                  />
                ) : field.type === "select" ? (
                  <select
                    id={`admin-field-${field.key}`}
                    className="admin-select"
                    value={String(values[field.key] ?? "")}
                    required={field.required}
                    onChange={(event) => updateValue(field.key, event.target.value)}
                    disabled={disabled || saving}
                  >
                    {(field.options ?? []).map((option) => (
                      <option value={option.value} key={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`admin-field-${field.key}`}
                    className="admin-input"
                    type={field.type === "number" ? "number" : field.type}
                    value={String(values[field.key] ?? "")}
                    required={field.required}
                    maxLength={field.maxLength}
                    onChange={(event) => updateValue(field.key, event.target.value)}
                    disabled={disabled || saving}
                  />
                )}
              </>
            )}
            {field.help ? <span className="admin-help">{field.help}</span> : null}
            {field.upload ? (
              <div className="admin-inline-links">
                <input
                  type="file"
                  accept={field.upload.accept}
                  aria-label={`Téléverser ${field.label}`}
                  onChange={(event) => {
                    void uploadFile(field, event.currentTarget.files?.[0]);
                    event.currentTarget.value = "";
                  }}
                  disabled={disabled || saving}
                />
                {values[field.key] ? (
                  <button
                    type="button"
                    className="admin-button"
                    disabled={disabled || saving}
                    onClick={() => void prepareMediaLink(field)}
                  >
                    Générer le lien de consultation
                  </button>
                ) : null}
                {mediaLinks[field.key] ? (
                  <a
                    className="admin-button"
                    href={mediaLinks[field.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ouvrir le fichier
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <div className="admin-actions">
        <button
          type="submit"
          className="admin-button admin-button-primary"
          disabled={disabled || saving}
        >
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}
