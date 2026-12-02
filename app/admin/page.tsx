import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  FolderKanban,
  MoveUpRight,
  Sparkles,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { AdminShell } from "./components/admin-shell";
import { requireAdmin } from "../_lib/supabase/require-admin.server";
import styles from "./admin.module.css";

const shortcuts = [
  {
    title: "Projets",
    description: "Consulter les projets du portfolio.",
    href: "/admin/projects",
    icon: FolderKanban,
    countKey: "projects",
  },
  {
    title: "Profil",
    description: "Consulter les informations du profil.",
    href: "/admin/profile",
    icon: UserRound,
    countKey: null,
  },
  {
    title: "Compétences",
    description: "Consulter les compétences enregistrées.",
    href: "/admin/skills",
    icon: Sparkles,
    countKey: "skills",
  },
  {
    title: "Expériences",
    description: "Consulter le parcours et les expériences.",
    href: "/admin/experiences",
    icon: BriefcaseBusiness,
    countKey: "experiences",
  },
  {
    title: "Certifications et attestations",
    description: "Gérer les certifications et les documents justificatifs.",
    href: "/admin/certifications",
    icon: Award,
    countKey: null,
  },
  {
    title: "Cours et ressources",
    description: "Gérer votre bibliothèque personnelle de supports et de liens.",
    href: "/admin/learning-resources",
    icon: BookOpen,
    countKey: null,
  },
] as const;

function formatCount(count: number | null) {
  return count === null ? "—" : count.toLocaleString("fr-FR");
}

export default async function AdminDashboardPage() {
  const supabase = await requireAdmin();
  const [projects, profile, profilePrivate, skills, experiences] = await Promise.all([
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("profile").select("id", { count: "exact", head: true }),
    supabase.from("profile_private").select("profile_id", { count: "exact", head: true }),
    supabase.from("skills").select("id", { count: "exact", head: true }),
    supabase.from("experiences").select("id", { count: "exact", head: true }),
  ]);

  const results = [
    ["projects", projects],
    ["profile", profile],
    ["profile_private", profilePrivate],
    ["skills", skills],
    ["experiences", experiences],
  ] as const;
  const hasDataError = results.some(([, result]) => result.error);

  results.forEach(([table, result]) => {
    if (result.error) {
      console.error(`Unable to load ${table} data for the admin dashboard.`, result.error);
    }
  });

  const counts = {
    projects: projects.error ? null : projects.count,
    skills: skills.error ? null : skills.count,
    experiences: experiences.error ? null : experiences.count,
  };
  const statCards = [
    { label: "Projets", count: counts.projects, icon: FolderKanban },
    { label: "Compétences", count: counts.skills, icon: Sparkles },
    { label: "Expériences", count: counts.experiences, icon: BriefcaseBusiness },
  ];

  return (
    <AdminShell
      activeSection="dashboard"
      title="Tableau de bord"
      description="Retrouvez ici un aperçu des contenus de votre portfolio."
    >
      {hasDataError ? (
        <p className={styles["notice"]} role="status">
          Certaines données n’ont pas pu être chargées. Les compteurs concernés restent
          indisponibles.
        </p>
      ) : null}

      <section aria-label="Indicateurs du portfolio">
        <div className={styles["statsGrid"]}>
          {statCards.map(({ label, count, icon: Icon }) => (
            <article className={styles["statCard"]} key={label}>
              <div className={styles["statTop"]}>
                <span className={styles["statLabel"]}>{label}</span>
                <span className={styles["statIcon"]}>
                  <Icon aria-hidden="true" />
                </span>
              </div>
              <strong className={styles["statValue"]}>{formatCount(count)}</strong>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="admin-shortcuts-title">
        <h2 className={styles["sectionHeading"]} id="admin-shortcuts-title">
          Accès aux contenus
        </h2>
        <div className={styles["shortcutsGrid"]}>
          {shortcuts.map(({ title, description, href, icon: Icon, countKey }) => {
            const count = countKey ? counts[countKey] : null;
            const detail =
              countKey && count !== null
                ? `${formatCount(count)} élément${count > 1 ? "s" : ""} enregistré${count > 1 ? "s" : ""}`
                : description;

            return (
              <Link className={styles["shortcutCard"]} href={href} key={href}>
                <span className={styles["shortcutIcon"]}>
                  <Icon aria-hidden="true" />
                </span>
                <span>
                  <span className={styles["shortcutTitle"]}>{title}</span>
                  <span className={styles["shortcutDescription"]}>{detail}</span>
                </span>
                <MoveUpRight className={styles["shortcutArrow"]} aria-hidden="true" />
              </Link>
            );
          })}
        </div>
      </section>
    </AdminShell>
  );
}
