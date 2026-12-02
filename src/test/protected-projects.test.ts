import { describe, expect, it } from "vitest";

import { isProtectedProjectSlug } from "../../app/_lib/protected-projects";

describe("protected historical projects", () => {
  it("protects all six restored project slugs", () => {
    expect(
      [
        "welcome-joj-dakar-2026",
        "kakatar",
        "projet-audiovisuel-clip",
        "logo-joj-dakar-2026",
        "toktok-livraison-restauration",
        "ina-store",
      ].every(isProtectedProjectSlug),
    ).toBe(true);
  });

  it("does not protect a newly created project", () => {
    expect(isProtectedProjectSlug("nouveau-projet")).toBe(false);
  });
});
