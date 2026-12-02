import {
  portraitUrl,
  projects as localProjects,
  skills as localSkills,
  timeline as localTimeline,
} from "@/lib/portfolio";

import type { PublicExperience, PublicProfile, PublicSkill } from "./public-content-types";
import { messages } from "./localization";

const profile: PublicProfile = {
  full_name: "Codou Sarr",
  role: messages.fr.hero.title,
  bio: messages.fr.about.paragraphs.join("\n\n"),
  email: "Scodou840@gmail.com",
  whatsapp: "77 758 28 46",
  avatar_url: portraitUrl,
};

const skills: PublicSkill[] = localSkills.map((skill, sort_order) => ({
  id: `legacy-skill-${sort_order}`,
  name: skill.title,
  category: null,
  level: null,
  description: skill.description,
  icon: skill.icon,
  sort_order,
}));

const experiences: PublicExperience[] = localTimeline.map((item, sort_order) => ({
  id: `legacy-timeline-${sort_order}`,
  title: item.title,
  organization: item.place,
  location: null,
  description: null,
  start_date: null,
  end_date: null,
  kind: item.kind,
  sort_order,
  period_text: item.period,
}));

export const legacyPortfolio = {
  projects: localProjects,
  profile,
  skills,
  experiences,
  projectError: false,
  contentErrors: { profile: false, skills: false, experiences: false },
};
