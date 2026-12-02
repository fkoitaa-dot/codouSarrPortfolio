import { AdminShell } from "../components/admin-shell";
import { CERTIFICATION_DOCUMENT_BUCKET } from "../../_lib/certifications";
import { requireAdmin } from "../../_lib/supabase/require-admin.server";
import styles from "../admin.module.css";
import { CertificationManager, type AdminCertification } from "./certification-manager";

export default async function AdminCertificationsPage() {
  const supabase = await requireAdmin();
  const [certificationsResult, privateResult] = await Promise.all([
    supabase
      .from("certifications")
      .select(
        "id, name, name_en, issuer, issuer_en, description, description_en, obtained_on, expires_on, verification_url, published, sort_order",
      )
      .order("sort_order", { ascending: true })
      .order("obtained_on", { ascending: false }),
    supabase
      .from("certification_private")
      .select(
        "certification_id, credential_id, document_path, document_name, document_size_bytes, document_mime_type, document_is_public",
      ),
  ]);

  if (certificationsResult.error) {
    console.error("Unable to load certifications for the admin page.", certificationsResult.error);
  }
  if (privateResult.error) {
    console.error(
      "Unable to load private certification details for the admin page.",
      privateResult.error,
    );
  }

  const error = certificationsResult.error ?? privateResult.error;
  const privateByCertificationId = new Map(
    (privateResult.data ?? []).map((details) => [details.certification_id, details]),
  );
  const certifications: AdminCertification[] = await Promise.all(
    (certificationsResult.data ?? []).map(async (record) => {
      const privateDetails = privateByCertificationId.get(record.id);
      let documentPreviewUrl: string | null = null;
      let documentDownloadUrl: string | null = null;

      if (privateDetails?.document_path) {
        const [previewResult, downloadResult] = await Promise.all([
          supabase.storage
            .from(CERTIFICATION_DOCUMENT_BUCKET)
            .createSignedUrl(privateDetails.document_path, 600),
          privateDetails.document_name
            ? supabase.storage
                .from(CERTIFICATION_DOCUMENT_BUCKET)
                .createSignedUrl(privateDetails.document_path, 600, {
                  download: privateDetails.document_name,
                })
            : Promise.resolve({ data: null, error: null }),
        ]);

        if (previewResult.error) {
          console.error(
            "Unable to create an admin preview URL for a certification document.",
            previewResult.error,
          );
        } else {
          documentPreviewUrl = previewResult.data.signedUrl;
        }
        if (downloadResult.error) {
          console.error(
            "Unable to create an admin download URL for a certification document.",
            downloadResult.error,
          );
        } else {
          documentDownloadUrl = downloadResult.data?.signedUrl ?? null;
        }
      }

      return {
        ...record,
        credential_id: privateDetails?.credential_id ?? null,
        document_path: privateDetails?.document_path ?? null,
        document_name: privateDetails?.document_name ?? null,
        document_size_bytes: privateDetails?.document_size_bytes ?? null,
        document_mime_type: privateDetails?.document_mime_type ?? null,
        document_is_public: privateDetails?.document_is_public ?? false,
        document_preview_url: documentPreviewUrl,
        document_download_url: documentDownloadUrl,
      };
    }),
  );

  return (
    <AdminShell
      activeSection="certifications"
      title="Certifications et attestations"
      description="Gérez les diplômes, certificats et attestations, ainsi que leur publication."
    >
      {error ? (
        <p className={styles["notice"]} role="alert">
          Les certifications n’ont pas pu être chargées. Vérifiez que la migration des
          certifications a été appliquée et que les politiques RLS sont actives.
          {error.code ? ` Code Supabase : ${error.code}.` : ""}
        </p>
      ) : (
        <CertificationManager certifications={certifications} />
      )}
    </AdminShell>
  );
}
