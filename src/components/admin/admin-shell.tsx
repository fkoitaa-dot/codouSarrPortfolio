import {
  Award,
  BookOpen,
  BriefcaseBusiness,
  Eye,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings2,
  Sparkles,
  UserRound,
  Wrench,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import styles from "../../../app/admin/admin.module.css";
import { getAdminAccess, getAdminSupabaseClient, type AdminAccess } from "@/lib/admin/supabase";

const navigation = [
  { id: "dashboard", label: "Tableau de bord", href: "/admin", icon: LayoutDashboard },
  { id: "messages", label: "Messages", href: "/admin/messages", icon: Mail },
  { id: "projects", label: "Projets", href: "/admin/projects", icon: FolderKanban },
  { id: "profile", label: "Profil", href: "/admin/profile", icon: UserRound },
  { id: "skills", label: "Compétences", href: "/admin/skills", icon: Sparkles },
  { id: "experiences", label: "Expériences", href: "/admin/experiences", icon: BriefcaseBusiness },
  {
    id: "certifications",
    label: "Certifications et attestations",
    href: "/admin/certifications",
    icon: Award,
  },
  {
    id: "learning-resources",
    label: "Cours et ressources",
    href: "/admin/learning-resources",
    icon: BookOpen,
  },
  { id: "settings", label: "Paramètres du site", href: "/admin/site-settings", icon: Settings2 },
  { id: "maintenance", label: "Maintenance", href: "/admin/maintenance", icon: Wrench },
] as const;

export type AdminSection = (typeof navigation)[number]["id"];

export function ProtectedAdminArea({
  activeSection,
  title,
  description,
  children,
}: {
  activeSection: AdminSection;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const [access, setAccess] = useState<AdminAccess | null>(null);
  const [accessError, setAccessError] = useState("");

  useEffect(() => {
    let active = true;
    getAdminAccess()
      .then((result) => {
        if (active) setAccess(result);
      })
      .catch((error: unknown) => {
        console.error("Unable to authorize the Vite administrator area.", error);
        if (active) setAccessError("L’accès administrateur n’a pas pu être vérifié.");
      });

    return () => {
      active = false;
    };
  }, []);

  if (!access && !accessError) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6" aria-busy="true">
        <p role="status">Vérification de la session administrateur…</p>
      </main>
    );
  }

  if (accessError || access?.status !== "authorized") {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <section className="w-full max-w-lg space-y-4 rounded-2xl border border-border bg-card p-8 text-center">
          <h1 className="text-2xl font-bold">Accès administrateur requis</h1>
          <p role="alert" className="text-sm text-muted-foreground">
            {accessError ||
              (access?.status === "not-admin"
                ? "Ce compte ne dispose pas des droits administrateur."
                : "Connectez-vous pour accéder à cette page.")}
          </p>
          <a
            href="/admin/login"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-3 font-medium text-primary-foreground"
          >
            Ouvrir la connexion
          </a>
        </section>
      </main>
    );
  }

  return (
    <AdminShell
      activeSection={activeSection}
      title={title}
      {...(description ? { description } : {})}
    >
      {children}
    </AdminShell>
  );
}

function AdminShell({
  activeSection,
  title,
  description,
  children,
}: {
  activeSection: AdminSection;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const [unreadCount, setUnreadCount] = useState<number | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    let active = true;
    const supabase = getAdminSupabaseClient();

    async function refreshUnreadCount() {
      const { count, error } = await supabase
        .from("contact_messages")
        .select("id", { count: "exact", head: true })
        .eq("is_read", false);

      if (error) {
        console.error("Unable to load the unread contact message count.", error);
        return;
      }
      if (active) setUnreadCount(count ?? 0);
    }

    void refreshUnreadCount();
    const intervalId = window.setInterval(() => void refreshUnreadCount(), 60_000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const { error } = await getAdminSupabaseClient().auth.signOut();
      if (error) {
        console.error("Unable to sign out from the Vite admin area.", error);
        setLogoutError("La déconnexion a échoué. Réessayez.");
        setLoggingOut(false);
        return;
      }
      window.location.assign("/admin/login");
    } catch (error) {
      console.error("Unable to sign out from the Vite admin area.", error);
      setLogoutError("La déconnexion a échoué. Réessayez.");
      setLoggingOut(false);
    }
  }

  return (
    <div className={styles["layout"]}>
      <aside className={styles["sidebar"]}>
        <div className={styles["brand"]}>
          <span className={styles["brandMark"]} aria-hidden="true">
            C
          </span>
          <span>
            <span className={styles["brandName"]}>COCO Portfolio</span>
            <span className={styles["brandCaption"]}>Espace administrateur</span>
          </span>
        </div>

        <nav className={styles["sidebarNav"]} aria-label="Navigation administrateur">
          <p className={styles["navLabel"]}>Navigation</p>
          <div className={styles["nav"]}>
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = item.id === activeSection;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`${styles["navLink"]}${isActive ? ` ${styles["navLinkActive"]}` : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className={styles["navIcon"]} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === "messages" && unreadCount !== null ? (
                    <span
                      className={styles["navCount"]}
                      aria-label={`${unreadCount} message${unreadCount === 1 ? "" : "s"} non lu${unreadCount === 1 ? "" : "s"}`}
                    >
                      {unreadCount}
                    </span>
                  ) : null}
                </a>
              );
            })}
          </div>
        </nav>

        <div className={styles["sidebarFooter"]}>
          {logoutError ? (
            <p className={styles["logoutError"]} role="alert">
              {logoutError}
            </p>
          ) : null}
          <button
            type="button"
            className={styles["logoutButton"]}
            onClick={() => void handleLogout()}
            disabled={loggingOut}
          >
            <LogOut className={styles["navIcon"]} aria-hidden="true" />
            <span>{loggingOut ? "Déconnexion…" : "Se déconnecter"}</span>
          </button>
        </div>
      </aside>

      <main className={styles["mainArea"]}>
        <header className={styles["pageHeader"]}>
          <div className={styles["pageHeaderMain"]}>
            <div className={styles["pageHeaderHeading"]}>
              <p className={styles["headerEyebrow"]}>Espace administrateur</p>
              <h1 className={styles["headerTitle"]}>{title}</h1>
            </div>
            <a href="/" className={styles["viewSiteButton"]}>
              <Eye className={styles["viewSiteIcon"]} aria-hidden="true" />
              <span>Voir mon site</span>
            </a>
          </div>
          {description ? <p className={styles["headerDescription"]}>{description}</p> : null}
        </header>
        <div className={styles["content"]}>{children}</div>
      </main>
    </div>
  );
}
