"use client";

import {
  BriefcaseBusiness,
  Award,
  BookOpen,
  FolderKanban,
  Eye,
  LayoutDashboard,
  LogOut,
  Mail,
  Settings2,
  Sparkles,
  UserRound,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { contactMessagesChangedEvent } from "../../_lib/contact-messages";
import { createSupabaseBrowserClient } from "../../_lib/supabase/browser";
import styles from "../admin.module.css";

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

type AdminSection = (typeof navigation)[number]["id"];

type AdminShellProps = {
  activeSection: AdminSection;
  title: string;
  description?: string;
  children: ReactNode;
};

export function AdminShell({ activeSection, title, description, children }: AdminShellProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const [unreadMessagesCount, setUnreadMessagesCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    async function refreshUnreadMessagesCount() {
      try {
        const { count, error } = await createSupabaseBrowserClient()
          .from("contact_messages")
          .select("id", { count: "exact", head: true })
          .eq("is_read", false);

        if (error) {
          console.error("Unable to load the unread contact message count.", error);
          return;
        }
        if (active) setUnreadMessagesCount(count ?? 0);
      } catch (error) {
        console.error("Unable to load the unread contact message count.", error);
      }
    }

    const handleMessagesChanged = () => {
      void refreshUnreadMessagesCount();
    };
    void refreshUnreadMessagesCount();
    window.addEventListener(contactMessagesChangedEvent, handleMessagesChanged);
    const refreshInterval = window.setInterval(handleMessagesChanged, 60_000);

    return () => {
      active = false;
      window.removeEventListener(contactMessagesChangedEvent, handleMessagesChanged);
      window.clearInterval(refreshInterval);
    };
  }, [pathname]);

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const { error } = await createSupabaseBrowserClient().auth.signOut();
      if (error) {
        console.error("Unable to sign out from the admin area.", error);
        setLogoutError("La déconnexion a échoué. Réessayez.");
        setLoggingOut(false);
        return;
      }

      router.replace("/admin/login");
      router.refresh();
    } catch (error) {
      console.error("Unable to sign out from the admin area.", error);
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
                <Link
                  key={item.id}
                  href={item.href}
                  className={`${styles["navLink"]}${isActive ? ` ${styles["navLinkActive"]}` : ""}`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <Icon className={styles["navIcon"]} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.id === "messages" && unreadMessagesCount !== null ? (
                    <span
                      className={styles["navCount"]}
                      aria-label={`${unreadMessagesCount} message${unreadMessagesCount === 1 ? "" : "s"} non lu${unreadMessagesCount === 1 ? "" : "s"}`}
                    >
                      {unreadMessagesCount}
                    </span>
                  ) : null}
                </Link>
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
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut className={styles["navIcon"]} aria-hidden="true" />
            <span>{loggingOut ? "Déconnexion..." : "Se déconnecter"}</span>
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
            <Link href="/" className={styles["viewSiteButton"]}>
              <Eye className={styles["viewSiteIcon"]} aria-hidden="true" />
              <span>Voir mon site</span>
            </Link>
          </div>
          {description ? <p className={styles["headerDescription"]}>{description}</p> : null}
        </header>
        <div className={styles["content"]}>{children}</div>
      </main>
    </div>
  );
}
