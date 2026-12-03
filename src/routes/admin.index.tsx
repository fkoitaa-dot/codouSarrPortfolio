import { createFileRoute } from "@tanstack/react-router";

import { AdminSectionContent } from "@/components/admin/admin-section";
import { ProtectedAdminArea } from "@/components/admin/admin-shell";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboardRoute,
});

function AdminDashboardRoute() {
  return (
    <ProtectedAdminArea
      activeSection="dashboard"
      title="Tableau de bord"
      description="Retrouvez ici un aperçu des contenus de votre portfolio."
    >
      <AdminSectionContent section="dashboard" />
    </ProtectedAdminArea>
  );
}
