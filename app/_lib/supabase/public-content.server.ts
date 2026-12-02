// eslint-disable-next-line no-restricted-imports -- Next.js keeps this loader server-only.
import "server-only";

import { z } from "zod";

import { skills as knownSkills } from "@/lib/portfolio";

import { isProfileCvPath } from "../project-media";
import type {
  PublicCertification,
  PublicExperience,
  PublicProfile,
  PublicSkill,
} from "../public-content-types";
import { createSupabaseServerClient } from "./server.server";
import { createSupabaseServiceClient } from "./service.server";

const profileSchema = z.object({
  id: z.string().uuid(),
  full_name: z.string(),
  role: z.string().nullable(),
  bio: z.string().nullable(),
  email: z.string().nullable(),
  whatsapp: z.string().nullable(),
  avatar_url: z.string().nullable(),
  professional_status: z
    .enum(["employed", "intern", "available", "freelance"])
    .nullable()
    .optional(),
  show_professional_status: z.boolean().optional(),
});

const privateProfileSchema = z.object({ cv_url: z.string().nullable() });

const skillsSchema = z.array(
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    category: z.string().nullable(),
    level: z.number().int().nullable(),
    description: z.string().nullable(),
    icon: z.string().nullable(),
    sort_order: z.number().int(),
  }),
);

const experiencesSchema = z.array(
  z.object({
    id: z.string().uuid(),
    title: z.string(),
    organization: z.string().nullable(),
    location: z.string().nullable(),
    description: z.string().nullable(),
    start_date: z.string().nullable(),
    end_date: z.string().nullable(),
    kind: z.enum(["experience", "formation"]).nullable(),
    sort_order: z.number().int(),
  }),
);

const certificationsSchema = z.array(
  z.object({
    id: z.string().uuid(),
    name: z.string(),
    name_en: z.string().nullable(),
    issuer: z.string().nullable(),
    issuer_en: z.string().nullable(),
    description: z.string().nullable(),
    description_en: z.string().nullable(),
    obtained_on: z.iso.date().nullable(),
    expires_on: z.iso.date().nullable(),
    verification_url: z
      .string()
      .url()
      .refine((value) => value.startsWith("https://"))
      .nullable(),
    sort_order: z.number().int(),
  }),
);

export type PublicPortfolioContent = {
  profile: PublicProfile | null;
  skills: PublicSkill[];
  experiences: PublicExperience[];
  certifications: PublicCertification[];
  errors: {
    profile: boolean;
    skills: boolean;
    experiences: boolean;
    certifications: boolean;
  };
};

async function loadPublicCertificationDocumentIds(certificationIds: string[]) {
  if (certificationIds.length === 0) return new Set<string>();

  try {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
      .from("certification_private")
      .select("certification_id, document_is_public")
      .in("certification_id", certificationIds)
      .eq("document_is_public", true);
    if (error) {
      throw new Error(
        `Supabase returned an error while loading public certification documents${error.code ? ` (${error.code})` : ""}.`,
      );
    }

    return new Set(data.map(({ certification_id }) => certification_id));
  } catch (error) {
    console.error("Unable to load public certification document visibility.", error);
    return new Set<string>();
  }
}

async function loadPublicCvUrl(profileId: string): Promise<string | null> {
  try {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
      .from("profile_private")
      .select("cv_url")
      .eq("profile_id", profileId)
      .maybeSingle();
    if (error) {
      throw new Error(
        `Supabase returned an error while loading the public CV${error.code ? ` (${error.code})` : ""}.`,
      );
    }
    if (!data) return null;

    const parsed = privateProfileSchema.safeParse(data);
    if (!parsed.success) {
      throw new Error("Supabase returned an invalid private profile response.");
    }
    if (!parsed.data.cv_url || !isProfileCvPath(parsed.data.cv_url)) return null;
    return "/api/profile/cv";
  } catch (error) {
    console.error("Unable to load the public CV reference.", error);
    return null;
  }
}

export async function getPublicPortfolioContent(): Promise<PublicPortfolioContent> {
  const emptyContent: PublicPortfolioContent = {
    profile: null,
    skills: [],
    experiences: [],
    certifications: [],
    errors: { profile: false, skills: false, experiences: false, certifications: false },
  };

  try {
    const supabase = await createSupabaseServerClient();
    const [profileResult, skillsResult, experiencesResult, certificationsResult] =
      await Promise.all([
        supabase
          .from("profile")
          .select(
            "id, full_name, role, bio, email, whatsapp, avatar_url, professional_status, show_professional_status",
          )
          .eq("is_primary", true)
          .maybeSingle(),
        supabase
          .from("skills")
          .select("id, name, category, level, description, icon, sort_order")
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("name", { ascending: true }),
        supabase
          .from("experiences")
          .select(
            "id, title, organization, location, description, start_date, end_date, kind, sort_order",
          )
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("start_date", { ascending: false }),
        supabase
          .from("certifications")
          .select(
            "id, name, name_en, issuer, issuer_en, description, description_en, obtained_on, expires_on, verification_url, sort_order",
          )
          .eq("published", true)
          .order("sort_order", { ascending: true })
          .order("obtained_on", { ascending: false }),
      ]);

    const profileParsed = profileResult.error
      ? null
      : profileResult.data === null
        ? null
        : profileSchema.safeParse(profileResult.data);
    const skillsParsed = skillsResult.error ? null : skillsSchema.safeParse(skillsResult.data);
    const experiencesParsed = experiencesResult.error
      ? null
      : experiencesSchema.safeParse(experiencesResult.data);
    const certificationsParsed = certificationsResult.error
      ? null
      : certificationsSchema.safeParse(certificationsResult.data);

    if (profileResult.error) {
      console.error("Unable to load the public portfolio profile.", profileResult.error);
    } else if (profileParsed && !profileParsed.success) {
      console.error(
        "Supabase returned unexpected public profile data.",
        profileParsed.error.issues,
      );
    }

    if (skillsResult.error) {
      console.error("Unable to load published portfolio skills.", skillsResult.error);
    } else if (skillsParsed && !skillsParsed.success) {
      console.error("Supabase returned unexpected public skills data.", skillsParsed.error.issues);
    }

    if (experiencesResult.error) {
      console.error("Unable to load published portfolio experiences.", experiencesResult.error);
    } else if (experiencesParsed && !experiencesParsed.success) {
      console.error(
        "Supabase returned unexpected public experience data.",
        experiencesParsed.error.issues,
      );
    }
    if (certificationsResult.error) {
      console.error(
        "Unable to load published portfolio certifications.",
        certificationsResult.error,
      );
    } else if (certificationsParsed && !certificationsParsed.success) {
      console.error(
        "Supabase returned unexpected published certification data.",
        certificationsParsed.error.issues,
      );
    }

    const cvUrl =
      profileParsed && profileParsed.success ? await loadPublicCvUrl(profileParsed.data.id) : null;
    const publicCertificationIds =
      certificationsParsed?.success && certificationsParsed.data.length > 0
        ? await loadPublicCertificationDocumentIds(certificationsParsed.data.map(({ id }) => id))
        : new Set<string>();

    return {
      profile:
        profileParsed && profileParsed.success
          ? {
              full_name: profileParsed.data.full_name,
              role: profileParsed.data.role,
              bio: profileParsed.data.bio,
              email: profileParsed.data.email,
              whatsapp: profileParsed.data.whatsapp,
              avatar_url: profileParsed.data.avatar_url,
              professional_status: profileParsed.data.professional_status ?? null,
              show_professional_status: profileParsed.data.show_professional_status ?? true,
              cv_url: cvUrl,
            }
          : null,
      skills: skillsParsed?.success
        ? skillsParsed.data.map((skill) => {
            const existingContent = knownSkills.find(({ title }) => title === skill.name);
            return {
              ...skill,
              description: skill.description ?? existingContent?.description ?? null,
              icon: skill.icon ?? existingContent?.icon ?? null,
            };
          })
        : [],
      experiences: experiencesParsed?.success ? experiencesParsed.data : [],
      certifications: certificationsParsed?.success
        ? certificationsParsed.data.map((certification) => ({
            ...certification,
            document_public: publicCertificationIds.has(certification.id),
          }))
        : [],
      errors: {
        profile: Boolean(profileResult.error || (profileParsed && !profileParsed.success)),
        skills: Boolean(skillsResult.error || (skillsParsed && !skillsParsed.success)),
        experiences: Boolean(
          experiencesResult.error || (experiencesParsed && !experiencesParsed.success),
        ),
        certifications: Boolean(
          certificationsResult.error || (certificationsParsed && !certificationsParsed.success),
        ),
      },
    };
  } catch (error) {
    console.error("Unexpected error loading public portfolio content.", error);
    return {
      ...emptyContent,
      errors: { profile: true, skills: true, experiences: true, certifications: true },
    };
  }
}
