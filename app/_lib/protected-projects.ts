const protectedProjectSlugs = new Set([
  "welcome-joj-dakar-2026",
  "kakatar",
  "projet-audiovisuel-clip",
  "logo-joj-dakar-2026",
  "toktok-livraison-restauration",
  "ina-store",
]);

export function isProtectedProjectSlug(slug: string) {
  return protectedProjectSlugs.has(slug);
}

export function getProtectedProjectSlugFilter() {
  return `(${[...protectedProjectSlugs].join(",")})`;
}
