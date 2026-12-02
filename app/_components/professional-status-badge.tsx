import { messages, type Language } from "../_lib/localization";
import type { ProfessionalStatus } from "../_lib/public-content-types";

export function ProfessionalStatusBadge({
  status,
  show,
  language,
}: {
  status: ProfessionalStatus | null;
  show: boolean;
  language: Language;
}) {
  if (!show || !status) return null;

  return (
    <p className="professional-status-badge" role="status">
      {messages[language].about.professionalStatus[status]}
    </p>
  );
}
