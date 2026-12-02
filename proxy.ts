import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import {
  getLegacyProjectImageName,
  isLegacyProjectImageReferenced,
} from "./app/_lib/project-media";
import { getSupabasePublicConfig } from "./app/_lib/supabase/config";

type MaintenanceStatus = "enabled" | "disabled" | "unavailable";
type LegacyImageProject = {
  slug: string;
  published: boolean;
  cover_image: string | null;
  gallery: string[] | null;
  source_details: unknown;
};

function isPublicStaticAsset(pathname: string) {
  let normalizedPath = pathname;
  try {
    normalizedPath = decodeURIComponent(pathname).toLowerCase();
  } catch {
    return false;
  }
  return (
    normalizedPath === "/robots.txt" ||
    normalizedPath === "/images/photoprofile.png" ||
    normalizedPath === "/images/favicon.png"
  );
}

function isLegacyPublicCv(pathname: string) {
  try {
    return decodeURIComponent(pathname).toLowerCase() === "/cv -codou sarr.pdf";
  } catch {
    return false;
  }
}

function parseLegacyImageProjects(value: unknown): LegacyImageProject[] | null {
  if (!Array.isArray(value)) return null;

  const projects: LegacyImageProject[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return null;
    const row = item as Record<string, unknown>;
    if (
      typeof row["slug"] !== "string" ||
      typeof row["published"] !== "boolean" ||
      (row["cover_image"] !== null && typeof row["cover_image"] !== "string") ||
      (row["gallery"] !== null &&
        (!Array.isArray(row["gallery"]) ||
          !row["gallery"].every((image) => typeof image === "string")))
    ) {
      return null;
    }

    projects.push({
      slug: row["slug"],
      published: row["published"],
      cover_image: row["cover_image"],
      gallery: row["gallery"],
      source_details: row["source_details"],
    });
  }
  return projects;
}

async function getLegacyImageProjects(projectSlug?: string, publishedOnly = false) {
  const { url, publishableKey } = getSupabasePublicConfig();
  const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  const apiKey = publishedOnly ? publishableKey : serviceRoleKey;
  if (!apiKey || (!publishedOnly && apiKey.startsWith("sb_publishable_"))) {
    throw new Error("The server-only Supabase key is unavailable.");
  }

  const pageSize = projectSlug ? 1 : 500;
  const projects: LegacyImageProject[] = [];
  let offset = 0;
  while (true) {
    const endpoint = new URL("/rest/v1/projects", url);
    endpoint.searchParams.set("select", "slug,published,cover_image,gallery,source_details");
    endpoint.searchParams.set("limit", String(pageSize));
    endpoint.searchParams.set("order", "slug.asc");
    if (publishedOnly) {
      endpoint.searchParams.set("published", "eq.true");
    }
    if (projectSlug) {
      endpoint.searchParams.set("slug", `eq.${projectSlug}`);
    } else {
      endpoint.searchParams.set("offset", String(offset));
    }

    const result = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        apikey: apiKey,
        authorization: `Bearer ${apiKey}`,
      },
      signal: AbortSignal.timeout(3000),
    });
    if (!result.ok) {
      throw new Error(`Supabase returned HTTP ${result.status} while checking a legacy image.`);
    }

    const page = parseLegacyImageProjects(await result.json());
    if (!page) throw new Error("Supabase returned invalid project media references.");
    projects.push(...page);
    if (projectSlug || page.length < pageSize) return projects;
    offset += page.length;
  }
}

async function getAdminSession(request: NextRequest) {
  let response = NextResponse.next({ request });
  const { url, publishableKey } = getSupabasePublicConfig();
  const supabase = createServerClient(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError) {
    console.error("Unable to verify an admin session for a legacy project image.", authError);
    return { response, status: "unavailable" as const };
  }
  if (!user) return { response, status: "denied" as const };

  const { data: adminUser, error: adminError } = await supabase
    .from("admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (adminError) {
    console.error("Unable to verify admin membership for a legacy project image.", adminError);
    return { response, status: "unavailable" as const };
  }
  return { response, status: adminUser ? ("allowed" as const) : ("denied" as const) };
}

function respondToLegacyImage(
  request: NextRequest,
  imageName: string,
  useStaticPath: boolean,
  response?: NextResponse,
) {
  const result = useStaticPath
    ? NextResponse.next({ request })
    : NextResponse.rewrite(new URL(`/images/${encodeURIComponent(imageName)}`, request.url), {
        request,
      });
  response?.cookies.getAll().forEach((cookie) => result.cookies.set(cookie));
  result.headers.set("Cache-Control", "private, no-store");
  result.headers.set("X-Content-Type-Options", "nosniff");
  return result;
}

async function handleLegacyImageRequest(
  request: NextRequest,
  options: { adminOnly: boolean; projectSlug?: string; useStaticPath: boolean },
) {
  const legacyPrefix = options.adminOnly
    ? "/api/admin/project-images/legacy/"
    : "/api/project-images/legacy/";
  const imageReference = options.useStaticPath
    ? request.nextUrl.pathname
    : `/images/${request.nextUrl.pathname.slice(legacyPrefix.length)}`;
  const imageName = getLegacyProjectImageName(imageReference);
  if (!imageName) return new NextResponse(null, { status: 404 });

  let sessionResponse: NextResponse | undefined;
  if (options.adminOnly) {
    const session = await getAdminSession(request);
    sessionResponse = session.response;
    if (session.status === "unavailable") {
      return new NextResponse(null, {
        status: 503,
        headers: { "Cache-Control": "private, no-store" },
      });
    }
    if (session.status !== "allowed") return new NextResponse(null, { status: 404 });
  }

  let projects: LegacyImageProject[];
  try {
    projects = await getLegacyImageProjects(options.projectSlug, !options.adminOnly);
  } catch (error) {
    console.error("Unable to verify a legacy project image reference.", error);
    return new NextResponse(null, {
      status: 503,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const associatedProjects = projects.filter((project) =>
    isLegacyProjectImageReferenced(project, imageName),
  );
  const authorized = options.adminOnly
    ? associatedProjects.length > 0
    : associatedProjects.some((project) => project.published);
  if (!authorized) return new NextResponse(null, { status: 404 });

  if (options.projectSlug) {
    const matchingPublishedProject = associatedProjects.some(
      (project) => project.slug === options.projectSlug && project.published,
    );
    if (!matchingPublishedProject) return new NextResponse(null, { status: 404 });
  }

  return respondToLegacyImage(request, imageName, options.useStaticPath, sessionResponse);
}

async function getMaintenanceStatus(): Promise<MaintenanceStatus> {
  try {
    const { url } = getSupabasePublicConfig();
    const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"];
    if (!serviceRoleKey || serviceRoleKey.startsWith("sb_publishable_")) {
      throw new Error("The server-only Supabase key is unavailable.");
    }

    const endpoint = new URL("/rest/v1/site_settings", url);
    endpoint.searchParams.set("select", "maintenance_enabled");
    endpoint.searchParams.set("singleton", "eq.true");

    const result = await fetch(endpoint, {
      cache: "no-store",
      headers: {
        apikey: serviceRoleKey,
        authorization: `Bearer ${serviceRoleKey}`,
      },
      signal: AbortSignal.timeout(3000),
    });

    if (!result.ok) {
      throw new Error(`Supabase returned HTTP ${result.status} while checking maintenance mode.`);
    }

    const rows: unknown = await result.json();
    if (!Array.isArray(rows)) {
      throw new Error("Supabase returned an invalid maintenance settings response.");
    }
    if (rows.length === 0) return "unavailable";

    const row = rows[0];
    if (
      typeof row !== "object" ||
      row === null ||
      !("maintenance_enabled" in row) ||
      typeof row.maintenance_enabled !== "boolean"
    ) {
      throw new Error("Supabase returned an invalid maintenance flag.");
    }

    return row.maintenance_enabled ? "enabled" : "disabled";
  } catch (error) {
    console.error("Unable to check maintenance mode; public requests will fail closed.", error);
    return "unavailable";
  }
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const pathname = request.nextUrl.pathname;

  if (isLegacyPublicCv(pathname)) {
    return new NextResponse(null, {
      status: 404,
      headers: {
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const publicLegacyImagePrefix = "/api/project-images/legacy/";
  const adminLegacyImagePrefix = "/api/admin/project-images/legacy/";
  if (pathname.startsWith(publicLegacyImagePrefix)) {
    const projectSlug = request.nextUrl.searchParams.get("project");
    if (!projectSlug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectSlug)) {
      return new NextResponse(null, { status: 404 });
    }
    return handleLegacyImageRequest(request, {
      adminOnly: false,
      projectSlug,
      useStaticPath: false,
    });
  }
  if (pathname.startsWith(adminLegacyImagePrefix)) {
    return handleLegacyImageRequest(request, {
      adminOnly: true,
      useStaticPath: false,
    });
  }
  if (pathname.startsWith("/images/") && !isPublicStaticAsset(pathname)) {
    return handleLegacyImageRequest(request, {
      adminOnly: false,
      useStaticPath: true,
    });
  }

  if (pathname.startsWith("/admin")) {
    const { url, publishableKey } = getSupabasePublicConfig();
    const supabase = createServerClient(url, publishableKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    });

    const isLoginRoute = pathname.replace(/\/$/, "") === "/admin/login";
    const redirect = (destination: string) => {
      const redirectResponse = NextResponse.redirect(new URL(destination, request.url));
      response.cookies.getAll().forEach((cookie) => redirectResponse.cookies.set(cookie));
      return redirectResponse;
    };
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return isLoginRoute ? response : redirect("/admin/login");
    }

    const { data: adminUser, error } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error("Unable to verify admin membership.", error);
      return redirect("/");
    }

    if (!adminUser) {
      return redirect("/");
    }

    return response;
  }

  if (isPublicStaticAsset(pathname)) {
    return response;
  }

  const maintenanceStatus = await getMaintenanceStatus();
  if (maintenanceStatus === "enabled") {
    return NextResponse.rewrite(new URL("/maintenance", request.url));
  }

  if (maintenanceStatus === "unavailable") {
    return new NextResponse("Service temporairement indisponible.", {
      status: 503,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "Retry-After": "300",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  if (pathname === "/maintenance") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static).*)"],
};
