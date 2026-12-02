import type { NextRequest } from "next/server";

import { getSupabasePublicConfig } from "../_lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const language = request.cookies.get("coco-language")?.value === "en" ? "en" : "fr";
  const { url } = getSupabasePublicConfig();
  const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];

  if (!serviceRoleKey || serviceRoleKey.startsWith("sb_publishable_")) {
    console.error(
      "Maintenance page cannot verify its state: the server-only Supabase key is unavailable.",
    );
    return new Response("Maintenance status unavailable.", { status: 503 });
  }

  const endpoint = new URL("/rest/v1/site_settings", url);
  endpoint.searchParams.set("select", "maintenance_enabled");
  endpoint.searchParams.set("singleton", "eq.true");

  try {
    const result = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        apikey: serviceRoleKey,
        authorization: `Bearer ${serviceRoleKey}`,
      },
      signal: AbortSignal.timeout(3000),
    });

    if (!result.ok) {
      throw new Error(`Supabase returned HTTP ${result.status} while rendering maintenance.`);
    }

    const rows: unknown = await result.json();
    if (!Array.isArray(rows)) throw new Error("Supabase returned an invalid maintenance response.");
    const firstRow = rows[0];
    const maintenanceEnabled =
      rows.length > 0 &&
      typeof firstRow === "object" &&
      firstRow !== null &&
      "maintenance_enabled" in firstRow &&
      firstRow.maintenance_enabled === true;

    if (!maintenanceEnabled) return new Response(null, { status: 404 });
  } catch (error) {
    console.error("Unable to verify maintenance status for its public response.", error);
    return new Response("Maintenance status unavailable.", { status: 503 });
  }

  const copy =
    language === "en"
      ? {
          title: "Site under maintenance",
          heading: "We’ll be back soon!",
          message: "We’re making a few updates. Please come back a little later.",
          thanks: "Thank you for your patience ❤️",
        }
      : {
          title: "Site en maintenance",
          heading: "Nous revenons bientôt !",
          message: "Nous effectuons quelques mises à jour. Nous vous invitons à revenir plus tard.",
          thanks: "Merci pour votre patience ❤️",
        };

  const html = `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${copy.title} — COCO</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#fbf8f2;color:#292522;font-family:Montserrat,Arial,sans-serif}.card{width:min(100%,620px);padding:clamp(32px,7vw,64px);border:1px solid #e8dfd3;border-radius:28px;background:#fffdf9;text-align:center;box-shadow:0 20px 70px #44351d12}.mark{display:grid;width:56px;height:56px;margin:0 auto 28px;place-items:center;border-radius:18px;background:#f4e7d4;color:#9b6b32;font-size:24px;font-weight:700}.eyebrow{margin:0 0 16px;color:#987247;font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase}h1{margin:0;font-size:clamp(30px,6vw,48px);letter-spacing:-.04em}p{margin:16px auto 0;color:#6d655c;font-size:16px;line-height:1.75}.thanks{margin-top:28px;color:#8f6336;font-weight:600}</style></head><body><main class="card"><div class="mark" aria-hidden="true">C</div><p class="eyebrow">COCO Portfolio</p><h1>${copy.title}</h1><p>${copy.heading}</p><p>${copy.message}</p><p class="thanks">${copy.thanks}</p></main></body></html>`;

  return new Response(html, {
    status: 503,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
      "Content-Type": "text/html; charset=utf-8",
      "Retry-After": "300",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
