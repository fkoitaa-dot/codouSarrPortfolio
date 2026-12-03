import { createFileRoute } from "@tanstack/react-router";

import { AdminSectionContent } from "@/components/admin/admin-section";
import { ProtectedAdminArea, type AdminSection } from "@/components/admin/admin-shell";

const sectionTitles: Record<string, { section: AdminSection; title: string; description: string }> =
  {
    messages: {
      section: "messages",
      title: "Messages",
      description: "Messages envoyés par les visiteurs depuis le formulaire de contact.",
    },
    projects: {
      section: "projects",
      title: "Projets",
      description: "Gérez les projets enregistrés dans Supabase et leur état de publication.",
    },
    profile: {
      section: "profile",
      title: "Profil",
      description: "Gérez les informations publiques et privées du profil.",
    },
    skills: {
      section: "skills",
      title: "Compétences",
      description: "Gérez les compétences affichées dans votre portfolio.",
    },
    experiences: {
      section: "experiences",
      title: "Expériences et formations",
      description: "Gérez les expériences professionnelles et les formations.",
    },
    certifications: {
      section: "certifications",
      title: "Certifications et attestations",
      description: "Gérez vos certifications et leurs documents justificatifs.",
    },
    "learning-resources": {
      section: "learning-resources",
      title: "Cours et ressources",
      description: "Gérez votre bibliothèque personnelle de supports et de liens.",
    },
    "site-settings": {
      section: "settings",
      title: "Paramètres du site",
      description: "Gérez les paramètres et métadonnées du site.",
    },
    maintenance: {
      section: "maintenance",
      title: "Maintenance",
      description: "Consultez et modifiez le paramètre de maintenance du site.",
    },
  };

export const Route = createFileRoute("/admin/$section")({
  component: AdminSectionRoute,
});

function AdminSectionRoute() {
  const { section: routeSection } = Route.useParams();
  const page = sectionTitles[routeSection];

  if (!page) {
    return (
      <main className="flex min-h-screen items-center justify-center px-6">
        <div className="text-center">
          <h1 className="text-6xl font-bold">404</h1>
          <p className="mt-3">Cette rubrique administrateur n’existe pas.</p>
          <a className="mt-5 inline-block underline" href="/admin">
            Retour au tableau de bord
          </a>
        </div>
      </main>
    );
  }

  return (
    <ProtectedAdminArea
      activeSection={page.section}
      title={page.title}
      description={page.description}
    >
      <AdminSectionContent section={page.section} />
    </ProtectedAdminArea>
  );
}
