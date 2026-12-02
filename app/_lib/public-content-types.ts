export type ProfessionalStatus = "employed" | "intern" | "available" | "freelance";

export type PublicProfile = {
  full_name: string;
  role: string | null;
  bio: string | null;
  email: string | null;
  whatsapp: string | null;
  avatar_url: string | null;
  cv_url?: string | null;
  professional_status?: ProfessionalStatus | null;
  show_professional_status?: boolean;
};

export type PublicSkill = {
  id: string;
  name: string;
  category: string | null;
  level: number | null;
  description: string | null;
  icon: string | null;
  sort_order: number;
};

export type PublicExperience = {
  id: string;
  title: string;
  organization: string | null;
  location: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  kind: "experience" | "formation" | null;
  sort_order: number;
  period_text?: string;
};

export type PublicCertification = {
  id: string;
  name: string;
  name_en: string | null;
  issuer: string | null;
  issuer_en: string | null;
  description: string | null;
  description_en: string | null;
  obtained_on: string | null;
  expires_on: string | null;
  verification_url: string | null;
  sort_order: number;
  document_public: boolean;
};
