export type AdminRecord = Record<string, unknown>;
export type FieldValue = string | boolean;
export type FieldValues = Record<string, FieldValue>;
export type FieldType =
  "text" | "textarea" | "number" | "date" | "checkbox" | "lines" | "json" | "select";

export type UploadConfig = {
  bucket: string;
  folder: (recordId: string) => string;
  accept: string;
  mimeTypes: string[];
  maxBytes: number;
  publicUrl?: boolean;
  privateMedia?: boolean;
  append?: boolean;
  setValues?: Record<string, FieldValue>;
  metadataFields?: { name: string; size: string; mimeType: string };
};

export type AdminField = {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  nullable?: boolean;
  wide?: boolean;
  maxLength?: number;
  options?: { value: string; label: string }[];
  help?: string;
  upload?: UploadConfig;
};

export function getAdminFieldValues(fields: AdminField[], record: AdminRecord): FieldValues {
  return Object.fromEntries(
    fields.map((field) => {
      const value = record[field.key];
      if (field.type === "checkbox") return [field.key, value === true];
      if (field.type === "lines") return [field.key, Array.isArray(value) ? value.join("\n") : ""];
      if (field.type === "json") {
        return [field.key, value == null ? "" : JSON.stringify(value, null, 2)];
      }
      return [field.key, value == null ? "" : String(value)];
    }),
  );
}

export function parseAdminFieldValues(fields: AdminField[], values: FieldValues): AdminRecord {
  const parsed: AdminRecord = {};
  for (const field of fields) {
    const raw = values[field.key];
    if (field.type === "checkbox") {
      parsed[field.key] = raw === true;
      continue;
    }

    const value = typeof raw === "string" ? raw.trim() : "";
    if (field.required && !value) throw new Error(`${field.label} est obligatoire.`);

    if (field.type === "lines") {
      const lines = value
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);
      parsed[field.key] = lines.length || field.nullable === false ? lines : null;
    } else if (field.type === "json") {
      if (!value && field.nullable !== false) {
        parsed[field.key] = null;
      } else {
        try {
          const json: unknown = JSON.parse(value || "{}");
          if (json === null || typeof json !== "object" || Array.isArray(json)) {
            throw new Error("La valeur doit être un objet JSON.");
          }
          parsed[field.key] = json;
        } catch (error) {
          throw new Error(
            error instanceof Error
              ? `${field.label} : ${error.message}`
              : `${field.label} est invalide.`,
          );
        }
      }
    } else if (field.type === "number") {
      if (!value) {
        parsed[field.key] = field.nullable === false ? 0 : null;
      } else {
        const numericValue = Number(value);
        if (!Number.isFinite(numericValue)) throw new Error(`${field.label} doit être un nombre.`);
        parsed[field.key] = numericValue;
      }
    } else {
      parsed[field.key] = value || (field.nullable === false ? "" : null);
    }
  }
  return parsed;
}

export function adminSupabaseError(operation: string, error: { code?: string } | null) {
  return `${operation}${error?.code ? ` (code Supabase ${error.code})` : ""}.`;
}

export function getAdminErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
