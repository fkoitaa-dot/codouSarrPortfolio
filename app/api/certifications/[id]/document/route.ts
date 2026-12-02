import { NextResponse } from "next/server";
import { z } from "zod";

import {
  CERTIFICATION_DOCUMENT_BUCKET,
  isCertificationDocumentPath,
} from "../../../../_lib/certifications";
import { createSupabaseServerClient } from "../../../../_lib/supabase/server.server";
import { createSupabaseServiceClient } from "../../../../_lib/supabase/service.server";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  }

  const supabase = await createSupabaseServerClient();
  const { data: certification, error: certificationError } = await supabase
    .from("certifications")
    .select("id")
    .eq("id", id)
    .eq("published", true)
    .maybeSingle();

  if (certificationError) {
    console.error(
      "Unable to verify publication before serving a certification document.",
      certificationError,
    );
    return NextResponse.json({ error: "Document temporairement indisponible." }, { status: 503 });
  }
  if (!certification) {
    return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  }

  const serviceClient = createSupabaseServiceClient();
  const { data: privateDetails, error: privateError } = await serviceClient
    .from("certification_private")
    .select("document_path, document_mime_type, document_is_public")
    .eq("certification_id", id)
    .maybeSingle();

  if (privateError) {
    console.error("Unable to load public certification document metadata.", privateError);
    return NextResponse.json({ error: "Document temporairement indisponible." }, { status: 503 });
  }
  if (
    !privateDetails?.document_is_public ||
    !privateDetails.document_path ||
    !privateDetails.document_mime_type ||
    !isCertificationDocumentPath(
      id,
      privateDetails.document_path,
      privateDetails.document_mime_type,
    )
  ) {
    return NextResponse.json({ error: "Document introuvable." }, { status: 404 });
  }

  const { data: signedDocument, error: signingError } = await serviceClient.storage
    .from(CERTIFICATION_DOCUMENT_BUCKET)
    .createSignedUrl(privateDetails.document_path, 300);
  if (signingError || !signedDocument?.signedUrl) {
    console.error("Unable to sign a published certification document.", signingError);
    return NextResponse.json({ error: "Document temporairement indisponible." }, { status: 503 });
  }

  const response = NextResponse.redirect(signedDocument.signedUrl);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
