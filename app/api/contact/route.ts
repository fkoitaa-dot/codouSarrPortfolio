import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { NextResponse } from "next/server";

import { contactMessageSubmissionSchema } from "../../_lib/contact-messages";
import { createSupabaseServiceClient } from "../../_lib/supabase/service.server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS_PER_WINDOW = 5;
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mppdgwgd";

function response(
  body: { error?: string; accepted?: boolean; stored?: boolean; emailSent?: boolean },
  status: number,
  retryAfter?: number,
) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (retryAfter !== undefined) headers.set("Retry-After", String(retryAfter));
  return NextResponse.json(body, { status, headers });
}

function getVercelClientAddress(request: Request) {
  if (process.env["VERCEL"] !== "1") return null;

  const address = request.headers.get("x-vercel-forwarded-for")?.trim();
  return address && isIP(address) !== 0 ? address : null;
}

export async function POST(request: Request) {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch (error) {
    console.error("Unable to parse a public contact message submission.", error);
    return response({ error: "Le formulaire est invalide." }, 400);
  }

  const parsed = contactMessageSubmissionSchema.safeParse(rawBody);
  if (!parsed.success) {
    return response({ error: "Vérifiez les champs obligatoires et l’adresse e-mail." }, 400);
  }
  if (parsed.data.contact_reference.trim()) {
    return response({ accepted: true }, 202);
  }

  const address = getVercelClientAddress(request);
  if (!address) {
    return response(
      { error: "Impossible de vérifier l’adresse de connexion. Veuillez réessayer plus tard." },
      503,
    );
  }

  try {
    const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
    if (!serviceRoleKey || serviceRoleKey.startsWith("sb_publishable_")) {
      throw new Error("The server-only Supabase key is unavailable.");
    }

    const senderIpHash = createHmac("sha256", serviceRoleKey).update(address).digest("hex");
    const supabase = createSupabaseServiceClient();
    const since = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString();
    const { count, error: rateLimitError } = await supabase
      .from("contact_messages")
      .select("sender_ip_hash", { count: "exact", head: true })
      .eq("sender_ip_hash", senderIpHash)
      .gt("created_at", since);

    if (rateLimitError) {
      console.error("Unable to check contact message rate limits.", rateLimitError);
      return response({ error: "La protection anti-spam est temporairement indisponible." }, 503);
    }
    if ((count ?? 0) >= MAX_SUBMISSIONS_PER_WINDOW) {
      return response(
        { error: "Trop de tentatives. Veuillez réessayer dans quelques minutes." },
        429,
        Math.ceil(RATE_LIMIT_WINDOW_MS / 1000),
      );
    }

    const { error } = await supabase.from("contact_messages").insert({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      sender_ip_hash: senderIpHash,
    });

    if (error) {
      console.error("Unable to store a public contact message.", error);
      return response({ error: "Le message n’a pas pu être enregistré." }, 503);
    }

    let emailSent = false;
    try {
      const emailResponse = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({
          name: parsed.data.name,
          email: parsed.data.email,
          subject: parsed.data.subject,
          message: parsed.data.message,
        }),
      });

      emailSent = emailResponse.ok;
      if (!emailSent) {
        console.error("Formspree rejected a stored contact message.", {
          status: emailResponse.status,
        });
      }
    } catch (error) {
      console.error("Unable to send the contact message notification through Formspree.", error);
    }

    return response({ accepted: true, stored: true, emailSent }, 201);
  } catch (error) {
    console.error("Unable to connect to Supabase to store a contact message.", error);
    return response({ error: "Le service de messagerie est temporairement indisponible." }, 503);
  }
}
