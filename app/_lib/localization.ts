import {
  projects as localProjects,
  skills as localSkills,
  timeline as localTimeline,
  type PortfolioProject,
  type ProjectCategory,
} from "@/lib/portfolio";
import type { ProjectTranslations } from "./public-projects";

export type Language = "fr" | "en";
export type Theme = "light" | "dark";

export const messages = {
  fr: {
    nav: {
      accueil: "Accueil",
      "a-propos": "À propos",
      competences: "Compétences",
      projets: "Projets",
      parcours: "Parcours",
      certifications: "Certifications",
      contact: "Contact",
    },
    skipToContent: "Aller au contenu",
    preferences: {
      darkMode: "Activer le mode sombre",
      lightMode: "Activer le mode clair",
      language: "Langue",
    },
    hero: {
      eyebrow: "1 - PORTFOLIO",
      title: "Référente digitale polyvalente",
      copy: "À la croisée de la communication, du design et de l’innovation numérique, je donne du sens aux idées et de la vie aux projets.",
      projects: "Découvrir mes projets",
      contact: "Me contacter",
      signature: "Un esprit créatif. Plusieurs horizons digitaux.",
      caption: "Créativité & polyvalence",
      expertise: [
        "Communication digitale",
        "Design graphique",
        "Audiovisuel",
        "UI / UX Design",
        "Innovation numérique",
      ],
      introduction: "Faisons connaissance",
    },
    about: {
      eyebrow: "01 — À propos",
      headingFirst: "Une vision créative.",
      headingSecond: "Une approche polyvalente.",
      paragraphs: [
        "Aspirante référente digitale en formation à l’Orange Digital Center, je développe mes compétences en communication digitale, design graphique, audiovisuel et gestion de projets numériques.",
        "Créative, polyvalente et organisée, je souhaite contribuer à des projets innovants et accompagner les organisations dans leur transformation digitale.",
      ],
      profileLabel: "Mon profil",
      profileValue: "Référente digitale polyvalente",
      educationLabel: "Formation",
      educationValue: "Orange Digital Center, Dakar (2026)",
      professionalStatus: {
        employed: "En poste",
        intern: "En stage",
        available: "Disponible",
        freelance: "Disponible en freelance",
      },
    },
    skills: {
      eyebrow: "02 — Compétences",
      headingFirst: "Plusieurs expertises.",
      headingSecond: "Une même envie de créer.",
      intro:
        "Sept domaines complémentaires pour imaginer, concevoir et donner forme aux projets digitaux.",
    },
    projects: {
      eyebrow: "03 — Projets & réalisations",
      headingFirst: "Des idées qui",
      headingSecond: "prennent forme.",
      intro: "Projets réalisés à la Sonatel Academy – Orange Digital Center en 2026.",
      note: "Visuels des projets.",
      filterLabel: "Filtrer les projets",
      filters: {
        Tous: "Tous",
        "Design graphique": "Design graphique",
        "UI / UX Design": "UI / UX Design",
        Audiovisuel: "Audiovisuel",
        "Identité visuelle / Design graphique": "Identité visuelle / Design graphique",
        "UI/UX Design / Vibe Coding": "UI/UX Design / Vibe Coding",
        "UI/UX Design / Reproduction d'interface web":
          "UI/UX Design / Reproduction d'interface web",
      },
      viewProject: "Voir le projet",
      illustration: "Visuel d’illustration",
    },
    journey: {
      eyebrow: "04 — Parcours",
      headingFirst: "Un parcours en mouvement.",
      headingSecond: "Une curiosité constante.",
      intro: "Les étapes qui construisent mon regard et ma pratique du digital.",
      education: "Formation",
      experience: "Expérience",
    },
    certifications: {
      eyebrow: "05 — Certifications",
      headingFirst: "Des compétences",
      headingSecond: "reconnues.",
      intro: "Certifications, diplômes et attestations publiés.",
      obtained: "Obtenue le",
      verification: "Vérifier la certification",
      document: "Consulter le document",
    },
    contact: {
      eyebrow: "06 — Contact",
      headingFirst: "Une idée ? Une opportunité ?",
      headingSecond: "Parlons-en.",
      intro:
        "Un projet créatif, une collaboration ou une rencontre professionnelle : je serai ravie d’échanger avec vous.",
      emailLabel: "E-mail professionnel",
      whatsappLabel: "WhatsApp",
      name: "Votre nom",
      namePlaceholder: "Nom et prénom",
      email: "Votre adresse e-mail",
      emailPlaceholder: "vous@exemple.com",
      subject: "Sujet",
      subjectPlaceholder: "Parlons de votre projet…",
      message: "Votre message",
      messagePlaceholder: "Une idée, une opportunité, une collaboration ?",
      send: "Envoyer mon message",
      sending: "Envoi en cours…",
      delivery: "Votre message sera transmis en toute confidentialité à l’espace administrateur.",
      success: "Votre message a bien été envoyé. Merci pour votre message !",
      emailError:
        "Votre message est enregistré dans l’administration, mais l’e-mail de notification n’a pas pu être envoyé.",
      sendError: "Votre message n’a pas pu être envoyé. Veuillez réessayer.",
      rateLimitError: "Trop de tentatives. Veuillez patienter quelques minutes avant de réessayer.",
      serviceError:
        "Le service de messagerie est temporairement indisponible. Vos champs ont été conservés ; veuillez réessayer plus tard.",
      networkError:
        "Une erreur de connexion a empêché l’envoi. Vérifiez votre connexion et réessayez.",
      errors: {
        name: "Veuillez renseigner votre nom.",
        email: "Veuillez renseigner une adresse e-mail valide.",
        subject: "Veuillez renseigner le sujet.",
        message: "Veuillez écrire votre message.",
      },
    },
    footer: {
      description: "Communication digitale, Design, Audiovisuel et Innovation numérique.",
      signature: "Créativité, sens et simplicité.",
      rights: "Tous droits réservés.",
      backToTop: "Retour en haut",
    },
    cv: {
      consult: "Consulter mon CV",
      download: "Télécharger mon CV",
      title: "Mon CV",
      description: "Consultez le document directement dans cette fenêtre.",
      loading: "Chargement du CV…",
      error: "Le CV ne peut pas être affiché dans cette fenêtre.",
      open: "Ouvrir le PDF",
      soon: "CV bientôt disponible",
      compactSoon: "Mon CV · bientôt",
      unavailable: "Le CV sera disponible après l’ajout du fichier PDF",
    },
    projectDetail: {
      allProjects: "Tous les projets",
      projectType: "Nature du projet",
      context: "Contexte",
      gallery: "Galerie du projet",
      presentation: "Le projet",
      presentationEyebrow: "01 — Présentation",
      problem: "Contexte et problématique",
      problemEyebrow: "02 — Enjeu",
      audienceLabel: "Public concerné",
      objectives: "Objectifs",
      objectivesEyebrow: "03 — Intention",
      audience: "Public cible",
      audienceEyebrow: "04 — Public",
      concept: "Concept et démarche créative",
      conceptEyebrow: "05 — Intention créative",
      process: "Démarche et étapes",
      processEyebrow: "06 — Méthode",
      role: "Missions et compétences mobilisées",
      roleEyebrow: "07 — Contribution",
      tools: "Outils, logiciels et technologies adaptés",
      toolsEyebrow: "08 — Ressources",
      toolDisclaimer:
        "Ces références correspondent aux besoins du projet. Leur mention indique des outils adaptés, et non une preuve qu’ils ont été utilisés pour produire les livrables présentés.",
      outcome: "Résultat et livrables",
      outcomeEyebrow: "09 — Livrables",
      skills: "Compétences démontrées",
      skillsEyebrow: "10 — Savoir-faire",
      scope: "Périmètre",
      scopeTitle: "Ce que présente cette fiche",
      contact: "Parlons de votre projet",
    },
    viewer: {
      zoomIn: "Zoomer",
      zoomOut: "Dézoomer",
      resetZoom: "Réinitialiser le zoom",
      openImage: "Ouvrir l’image originale",
      scrollArea: "Zone défilable pour explorer",
      hint: "Faites glisser ou utilisez la molette; zoom avec les commandes.",
      imageError: "Cette image ne peut pas être affichée.",
      pdfLabel: "Document PDF INA STORE",
      originalDocument: "Document original — toutes les pages sont consultables ci-dessous.",
      openPdf: "Ouvrir le PDF",
      downloadPdf: "Télécharger le PDF",
      loadingPdf: "Chargement du document PDF…",
      pdfError: "Le document ne peut pas être affiché ici pour le moment.",
      scrollPdf: "Faire défiler le PDF",
    },
    notFound: {
      title: "Projet indisponible",
      description: "Ce projet n’existe pas ou n’est plus disponible.",
      back: "Retour aux projets",
    },
    dataStatus: {
      loading: "Chargement du portfolio…",
      error: "Ces informations ne sont pas disponibles pour le moment.",
      empty: "Aucun contenu n’est publié dans cette section pour le moment.",
      current: "En cours",
    },
  },
  en: {
    nav: {
      accueil: "Home",
      "a-propos": "About",
      competences: "Skills",
      projets: "Projects",
      parcours: "Experience",
      certifications: "Certifications",
      contact: "Contact",
    },
    skipToContent: "Skip to content",
    preferences: {
      darkMode: "Switch to dark mode",
      lightMode: "Switch to light mode",
      language: "Language",
    },
    hero: {
      eyebrow: "1 - PORTFOLIO",
      title: "Versatile Digital Specialist",
      copy: "Working at the intersection of communication, design and digital innovation, I bring ideas to life and give projects purpose.",
      projects: "Explore my projects",
      contact: "Get in touch",
      signature: "A creative mind. Many digital horizons.",
      caption: "Creativity & versatility",
      expertise: [
        "Digital communication",
        "Graphic design",
        "Audiovisual production",
        "UI / UX design",
        "Digital innovation",
      ],
      introduction: "Get to know me",
    },
    about: {
      eyebrow: "01 — About",
      headingFirst: "A creative vision.",
      headingSecond: "A versatile approach.",
      paragraphs: [
        "I am training to become a digital specialist at Orange Digital Center, where I am developing skills in digital communication, graphic design, audiovisual production and digital project management.",
        "Creative, versatile and organised, I am eager to contribute to innovative projects and help organisations with their digital transformation.",
      ],
      profileLabel: "Profile",
      profileValue: "Versatile Digital Specialist",
      educationLabel: "Training",
      educationValue: "Orange Digital Center, Dakar (2026)",
      professionalStatus: {
        employed: "Employed",
        intern: "Intern",
        available: "Available",
        freelance: "Available for freelance",
      },
    },
    skills: {
      eyebrow: "02 — Skills",
      headingFirst: "A range of expertise.",
      headingSecond: "One shared desire to create.",
      intro: "Seven complementary fields to imagine, design and bring digital projects to life.",
    },
    projects: {
      eyebrow: "03 — Projects & work",
      headingFirst: "Ideas that",
      headingSecond: "take shape.",
      intro: "Projects developed at Sonatel Academy – Orange Digital Center in 2026.",
      note: "Project visuals.",
      filterLabel: "Filter projects",
      filters: {
        Tous: "All",
        "Design graphique": "Graphic design",
        "UI / UX Design": "UI / UX design",
        Audiovisuel: "Audiovisual",
        "Identité visuelle / Design graphique": "Visual identity / Graphic design",
        "UI/UX Design / Vibe Coding": "UI/UX design / Vibe coding",
        "UI/UX Design / Reproduction d'interface web": "UI/UX design / Web interface recreation",
      },
      viewProject: "View project",
      illustration: "Illustrative visual",
    },
    journey: {
      eyebrow: "04 — Experience",
      headingFirst: "A journey in motion.",
      headingSecond: "Always curious.",
      intro: "The milestones shaping my perspective and practice in the digital field.",
      education: "Education",
      experience: "Experience",
    },
    certifications: {
      eyebrow: "05 — Certifications",
      headingFirst: "Recognised",
      headingSecond: "expertise.",
      intro: "Published certifications, diplomas and credentials.",
      obtained: "Obtained",
      verification: "Verify this certification",
      document: "View document",
    },
    contact: {
      eyebrow: "06 — Contact",
      headingFirst: "An idea? An opportunity?",
      headingSecond: "Let's talk.",
      intro:
        "A creative project, a collaboration or a professional introduction — I would be delighted to hear from you.",
      emailLabel: "Professional email",
      whatsappLabel: "WhatsApp",
      name: "Your name",
      namePlaceholder: "First and last name",
      email: "Your email address",
      emailPlaceholder: "you@example.com",
      subject: "Subject",
      subjectPlaceholder: "Tell me about your project…",
      message: "Your message",
      messagePlaceholder: "An idea, an opportunity or a collaboration?",
      send: "Send my message",
      sending: "Sending…",
      delivery: "Your message will be sent securely to the portfolio administrator.",
      success: "Your message has been sent. Thank you for getting in touch!",
      emailError:
        "Your message is saved in the admin area, but the email notification could not be sent.",
      sendError: "Your message could not be sent. Please try again.",
      rateLimitError: "Too many attempts. Please wait a few minutes before trying again.",
      serviceError:
        "Messaging is temporarily unavailable. Your entries have been kept; please try again later.",
      networkError: "A connection problem prevented delivery. Check your connection and try again.",
      errors: {
        name: "Please enter your name.",
        email: "Please enter a valid email address.",
        subject: "Please enter a subject.",
        message: "Please write your message.",
      },
    },
    footer: {
      description: "Digital communication, design, audiovisual production and digital innovation.",
      signature: "Creativity, purpose and simplicity.",
      rights: "All rights reserved.",
      backToTop: "Back to top",
    },
    cv: {
      consult: "View my CV",
      download: "Download my CV",
      title: "My CV",
      description: "View the document directly in this window.",
      loading: "Loading CV…",
      error: "The CV cannot be displayed in this window.",
      open: "Open PDF",
      soon: "CV coming soon",
      compactSoon: "My CV · soon",
      unavailable: "The CV will be available once the PDF has been added",
    },
    projectDetail: {
      allProjects: "All projects",
      projectType: "Project type",
      context: "Context",
      gallery: "Project gallery",
      presentation: "The project",
      presentationEyebrow: "01 — Overview",
      problem: "Context and challenge",
      problemEyebrow: "02 — The challenge",
      audienceLabel: "People served",
      objectives: "Objectives",
      objectivesEyebrow: "03 — Intent",
      audience: "Target audience",
      audienceEyebrow: "04 — Audience",
      concept: "Concept and creative approach",
      conceptEyebrow: "05 — Creative direction",
      process: "Approach and process",
      processEyebrow: "06 — Process",
      role: "Role and skills applied",
      roleEyebrow: "07 — Contribution",
      tools: "Relevant tools and technologies",
      toolsEyebrow: "08 — Resources",
      toolDisclaimer:
        "These tools are suited to the project’s needs. Their inclusion does not claim that they were used to produce the work shown.",
      outcome: "Outcome and deliverables",
      outcomeEyebrow: "09 — Deliverables",
      skills: "Skills demonstrated",
      skillsEyebrow: "10 — Skills",
      scope: "Scope",
      scopeTitle: "What this case study covers",
      contact: "Let's discuss your project",
    },
    viewer: {
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      resetZoom: "Reset zoom",
      openImage: "Open original image",
      scrollArea: "Scrollable area to explore",
      hint: "Drag or use the scroll wheel; use the controls to zoom.",
      imageError: "This image could not be displayed.",
      pdfLabel: "INA STORE PDF document",
      originalDocument: "Original document — all pages can be viewed below.",
      openPdf: "Open PDF",
      downloadPdf: "Download PDF",
      loadingPdf: "Loading PDF document…",
      pdfError: "The document cannot be displayed here right now.",
      scrollPdf: "Scroll through PDF",
    },
    notFound: {
      title: "Project unavailable",
      description: "This project does not exist or is no longer available.",
      back: "Back to projects",
    },
    dataStatus: {
      loading: "Loading portfolio…",
      error: "This information is not available right now.",
      empty: "There is no published content in this section yet.",
      current: "Present",
    },
  },
} as const;

export type Copy = (typeof messages)["fr"];

type ProjectText = {
  title: string;
  category: string;
  description: string;
  imageAlt: string;
  imageLabel: string;
  imageCaption: string;
  context: string;
  projectType: string;
  presentation: string;
  problem: string;
  audience: string;
  objectives: string[];
  concept: string;
  role: string;
  responsibilities: string[];
  process: { title: string; description: string }[];
  tools: { category: string; name: string; usage: string }[];
  deliverables: string[];
  outcome: string;
  skills: string[];
  scopeNote: string;
  gallery?: { alt: string; label: string }[];
};

const englishProjects: Record<string, ProjectText> = {
  "welcome-joj-dakar-2026": {
    title: "JANT JOJ, a tourism, culture and solidarity app",
    category: "UI / UX Design",
    description:
      "A collaborative app concept for the Dakar 2026 Youth Olympic Games, bringing together mobility, heritage discovery, visibility for local businesses and mutual support.",
    imageAlt: "JANT JOJ logo — Teranga in action",
    imageLabel: "Associated visual",
    imageCaption:
      "The visual associated with this case study is the JANT JOJ logo. It represents the project's identity, not a screenshot of the app interface.",
    context: "Sonatel Academy – Orange Digital Center (2026)",
    projectType: "Collaborative digital project for tourism, culture and solidarity",
    presentation:
      "JANT JOJ is a collaborative app concept designed to support the Dakar 2026 Youth Olympic Games. It goes beyond practical information about competitions: it aims to make welcoming visitors and getting around easier while helping them discover Senegal, its heritage and local talent. The project brings together the event experience, local promotion and mutual support.",
    problem:
      "During an international event, visitors and spectators need to find their way between venues, while tourism information and local offers can be scattered across different sources. JANT JOJ addresses this design challenge by bringing mobility guidance, cultural resources, local activities and solidarity into one proposal. The challenge is to make these complementary services easy to understand without reducing the app to a navigation tool.",
    audience:
      "The project is for Youth Olympic Games visitors and spectators who want to find their way around, discover Senegal or ask for help. It also concerns craftspeople, artists and local entrepreneurs who can present their activities and services, as well as volunteers and people who can assist someone who has requested support.",
    objectives: [
      "Help visitors understand travel options by area and reach competition venues.",
      "Give local craftspeople, artists and entrepreneurs visibility among Games audiences.",
      "Connect visits to historic sites with cultural information and nearby local activities.",
      "Offer a mutual-support service where someone can request help in an area and a nearby available person can respond.",
      "Create a welcoming experience combining the event, discovery of Senegal and solidarity.",
    ],
    concept:
      "The concept brings together four complementary services. The mobility section groups routes, available transport by area and directions to competition venues. Local businesses can present activities and services so visitors can discover Senegalese skills and entrepreneurship. The heritage section introduces historic sites, their stories and nearby local activities. Finally, the mutual-support section lets someone request assistance in a particular area so a volunteer or available person nearby can help. Together, these services give the project its tourism, cultural, economic and social dimensions.",
    role: "Contribution to the design of a collaborative digital project",
    responsibilities: [
      "Contribute to the team's thinking about the app's vision and services.",
      "Help organise users' needs into four clearly identified service areas.",
      "Apply a user-centred approach focused on understanding needs and making journeys clear.",
    ],
    process: [
      {
        title: "Choose a need and find the right service",
        description:
          "The proposed journey starts with a clear entry point to the four services. Visitors can go to mobility, local activities, heritage or mutual support according to their situation rather than browse one undifferentiated stream of content.",
      },
      {
        title: "Mobility and routes",
        description:
          "Visitors check routes and transport available in their area, then find how to reach a competition venue. The design goal is to make useful directions easy to find and follow; the available material does not confirm a working map or navigation service.",
      },
      {
        title: "Local craftspeople, artists and entrepreneurs",
        description:
          "Local businesses can propose their activities and services on the platform. Visitors explore these offers to discover Senegalese skills and initiatives. The concept provides for visibility, but does not establish that online bookings or transactions are available.",
      },
      {
        title: "Historic and cultural heritage",
        description:
          "The journey highlights historic sites in Dakar and Senegal, together with information about their stories. It connects discovery with nearby activities offered by local makers and businesses, bringing cultural visits closer to the local economy.",
      },
      {
        title: "Mutual support and solidarity",
        description:
          "Someone who needs assistance or guidance can report their need in an area. A volunteer or another available person nearby can then offer help. This is the service principle described in the concept, not a technically confirmed live feature.",
      },
      {
        title: "Shape the UX/UI experience",
        description:
          "Navigation should make the four services easy to recognise, use clear labels and connect each need with the right information. A readable visual hierarchy, consistent signposting, clear copy and attention to smaller screens are suitable principles for the project's varied audiences.",
      },
    ],
    tools: [
      {
        category: "UX/UI design",
        name: "Figma",
        usage:
          "Create wireframes, organise screens for the four services and map the proposed journeys in a mock-up or prototype.",
      },
      {
        category: "Collaborative workshops",
        name: "Miro",
        usage:
          "Map the needs of visitors and local businesses, structure information and support collaborative journey design.",
      },
      {
        category: "Proposed development technologies",
        name: "HTML, CSS and JavaScript",
        usage:
          "Provide a web foundation for interface structure, responsive presentation and browser-side interactions if the concept is developed as a web app.",
      },
      {
        category: "Proposed development technology",
        name: "React",
        usage:
          "Build a web interface from reusable components, for example to present service categories and their content.",
      },
    ],
    deliverables: [
      "A collaborative app concept for the Dakar 2026 Youth Olympic Games, organised around mobility, local businesses, heritage and mutual support.",
      "The JANT JOJ logo, included as an associated visual for the case study.",
    ],
    outcome:
      "JANT JOJ proposes a welcoming experience that connects getting around during the Games, cultural tourism, local entrepreneurship and solidarity. The available material documents the project's vision and four services; it does not demonstrate a launched app, a final prototype, user testing or measured results.",
    skills: [
      "UX/UI design",
      "Information architecture",
      "Multi-service journey design",
      "Design for varied audiences",
      "Local heritage and business promotion",
      "Teamwork",
    ],
    scopeNote:
      "The four areas are presented as services proposed in the concept. The material documents the collaborative idea and includes the JANT JOJ logo as an associated visual, but does not confirm a live app, calculated routes, automated matching or support requests handled in production. Figma, Miro, HTML, CSS, JavaScript and React are suitable tools and technologies, not confirmed project usage.",
    gallery: [
      { alt: "JANT JOJ logo — Teranga in action", label: "JANT JOJ logo" },
      {
        alt: "Additional JANT JOJ project visual shared on 28 April 2026",
        label: "JANT JOJ visual — 28 April 2026",
      },
      {
        alt: "Second additional JANT JOJ project visual shared on 28 April 2026",
        label: "JANT JOJ visual — 28 April 2026 (2)",
      },
      {
        alt: "Additional JANT JOJ project visual shared on 2 May 2026",
        label: "JANT JOJ visual — 2 May 2026, 6:49 pm",
      },
      {
        alt: "Second additional JANT JOJ project visual shared on 2 May 2026",
        label: "JANT JOJ visual — 2 May 2026, 6:49 pm (2)",
      },
    ],
  },
  kakatar: {
    title: "KAKATAR, a communications agency concept",
    category: "Graphic design",
    description:
      "A communications agency concept developed for a Community Management module, covering brand identity, digital strategy, social media and an editorial calendar.",
    imageAlt: "KAKATAR visual identity",
    imageLabel: "Visual identity",
    imageCaption: "KAKATAR brand identity visual associated with this case study.",
    context: "Sonatel Academy – Orange Digital Center (2026)",
    projectType: "Training project — Community Management module",
    presentation:
      "KAKATAR is a communications agency concept developed as part of a Community Management module. The project brings together a brand identity, digital strategy, social media presence and editorial planning.",
    problem:
      "An agency needs to make its offer clear and keep its brand recognisable across every channel. KAKATAR explores the consistency between the concept, visual identity and digital voice rather than presenting commercial results.",
    audience:
      "The concept is aimed at brands and organisations looking to clarify their image and structure their digital communications.",
    objectives: [
      "Define a clear concept and positioning for the agency.",
      "Create a brand identity that supports its value proposition.",
      "Structure communication themes and a social media presence.",
      "Plan posts in an editorial calendar.",
    ],
    concept:
      "KAKATAR's value proposition treats communication as a coherent whole: a recognisable brand, social-first content and an editorial plan. The project presents brand identity, digital strategy and Community Management as services; it describes a working concept, not a proven commercial agency.",
    role: "Agency concept development",
    responsibilities: [
      "Develop the agency concept and brand universe.",
      "Explore positioning and consistency across digital communications.",
      "Organise topics and publishing cadence in an editorial calendar.",
    ],
    process: [
      {
        title: "Define the concept and positioning",
        description:
          "Clarify the agency's place in the market, value proposition and intended perception.",
      },
      {
        title: "Build the brand identity",
        description:
          "Create visual and editorial cues that make the brand recognisable and consistent.",
      },
      {
        title: "Structure the communications offer",
        description:
          "Connect brand identity, digital strategy, social media and Community Management in a clear presentation of services.",
      },
      {
        title: "Plan the brand's voice",
        description:
          "Organise content ideas and publishing in an editorial calendar, with a regular cadence and consistent themes.",
      },
    ],
    tools: [
      {
        category: "Identity and visual content",
        name: "Canva",
        usage: "Apply an identity to communications materials and social-ready visual formats.",
      },
      {
        category: "Vector design",
        name: "Adobe Illustrator",
        usage: "Create or refine graphic elements and vector logos.",
      },
      {
        category: "Image editing and composition",
        name: "Adobe Photoshop",
        usage: "Prepare images and compose campaign visuals.",
      },
      {
        category: "Social publishing and tracking",
        name: "Meta Business Suite",
        usage: "Schedule posts and monitor their distribution on Meta platforms.",
      },
    ],
    deliverables: [
      "KAKATAR concept and brand identity.",
      "Digital strategy themes and a social media presence.",
      "An editorial calendar for organising content.",
    ],
    outcome:
      "The result is an agency concept supported by a brand direction and a communications plan. The work highlights editorial structure; it does not claim real clients, revenue or campaign performance.",
    skills: [
      "Brand positioning",
      "Visual identity",
      "Digital strategy",
      "Community Management",
      "Editorial planning",
    ],
    scopeNote:
      "KAKATAR is presented as a training design project. The material describes a communications proposal and does not constitute commercial results or measured campaigns.",
    gallery: [
      { alt: "KAKATAR visual identity", label: "KAKATAR visual identity" },
      { alt: "Additional KAKATAR project poster", label: "KAKATAR poster" },
      { alt: "KAKATAR project carousel visual", label: "KAKATAR carousel — 1" },
    ],
  },
  "projet-audiovisuel-clip": {
    title: "Audiovisual project — music video production",
    category: "Audiovisual",
    description:
      "Contributed to producing a music video as part of an audiovisual module, applying video production techniques in practice.",
    imageAlt: "Poster for the LEGET audiovisual project",
    imageLabel: "Associated poster",
    imageCaption:
      "The LEGET poster is associated with this audiovisual project; its printed details announce a release.",
    context: "Sonatel Academy – Orange Digital Center (2026)",
    projectType: "Audiovisual training project",
    presentation:
      "This production was part of the audiovisual module in the Digital Specialist programme. The project centres on a music video titled LEGET; its associated poster introduces the promotional universe and announced release details.",
    problem:
      "A music video turns an idea into visual storytelling: deciding what the audience sees, organising sequences and building progression through rhythm and sound. This project provided a setting to learn that production process.",
    audience:
      "The music video is intended for viewers discovering an audiovisual creation and its universe through imagery, story and promotional materials.",
    objectives: [
      "Contribute to producing a music video as part of a training project.",
      "Practise audiovisual preparation, production and post-production principles.",
      "Create a coherent visual direction for the project and its communications.",
    ],
    concept:
      "The LEGET poster establishes a dramatic tone through a dark background, high-contrast red typography, a portrait, roses and fire effects. This visual tension sets an atmosphere before viewing. It represents the project's visual universe; on its own, it does not establish who made the filming or editing decisions.",
    role: "Production team contributor",
    responsibilities: [
      "Contribute to the music-video project as part of the audiovisual module.",
      "Apply video production techniques practised during the training.",
    ],
    process: [
      {
        title: "Preparation and creative intent",
        description:
          "Define the subject, atmosphere and progression of the video to prepare a coherent visual narrative. The LEGET visual provides an indication of the project's tone.",
      },
      {
        title: "Plan the scenes",
        description:
          "Break the story into shots and sequences to guide what viewers discover and direct their attention.",
      },
      {
        title: "Production",
        description:
          "Translate the intention into footage, considering scenes, framing, light and continuity.",
      },
      {
        title: "Editing and finishing",
        description:
          "Assemble the sequences and shape the pace through editing; sound and finishing work reinforce the overall result.",
      },
    ],
    tools: [
      {
        category: "Editing and assembly",
        name: "Adobe Premiere Pro",
        usage: "Review footage, build the edit, shape its pace and prepare an export.",
      },
      {
        category: "Motion design and titles",
        name: "Adobe After Effects",
        usage: "Create animated titles and graphic elements when the project calls for them.",
      },
    ],
    deliverables: [
      "Contribution to producing a music video as part of the training programme.",
      "The LEGET poster associated with this case study; it includes a release date and logos for several distribution platforms.",
    ],
    outcome:
      "The project highlights audiovisual production experience and a distinctive communications universe. The poster mentions a release and platforms, but these details do not prove that the video was published or achieved an audience.",
    skills: [
      "Visual storytelling",
      "Understanding production stages",
      "Rhythm and continuity",
      "Visual direction analysis",
    ],
    scopeNote:
      "This case study describes participation in the production project. It does not individually claim responsibility for framing, filming, editing or sound work because no role breakdown is available; the poster is the visual deliverable currently on file.",
  },
  "logo-joj-dakar-2026": {
    title: "JOJ Dakar 2026 logo design",
    category: "Visual identity / Graphic design",
    description:
      "A proposed logo for the Dakar 2026 Youth Olympic Games, exploring graphic design, visual composition, colour and symbols associated with the event.",
    imageAlt: "Proposed logo for the Dakar 2026 Youth Olympic Games",
    imageLabel: "Logo proposal",
    imageCaption:
      "The supplied graphic is presented as a design proposal, not as an officially approved logo.",
    context: "Dakar 2026 Youth Olympic Games",
    projectType: "Visual identity proposal",
    presentation:
      "This graphic design project proposes a visual mark for the Dakar 2026 Youth Olympic Games. It explores the relationship between the symbol, typography and event wording.",
    problem:
      "The challenge is to bring several cues — the event, Dakar, youth and sport — together in a composition that is immediately readable. The symbol needs to remain recognisable alongside the name and date.",
    audience:
      "The visual is intended for Games audiences and people discovering the event through its communications materials.",
    objectives: [
      "Create a logo proposal associated with the Dakar 2026 Youth Olympic Games.",
      "Combine sporting and event-related symbols in a memorable mark.",
      "Establish a clear hierarchy between the symbol, city name and date.",
    ],
    concept:
      "The composition places a multicoloured star above “DAKAR 2026”, followed by the words “Youth Olympic Games”. The Olympic rings and “Youth Olympic Games” label add sporting and international cues. The colourful symbol, dark text and light background create contrast and help the design remain legible at a glance.",
    role: "Designer of a logo proposal",
    responsibilities: [
      "Design the graphic proposal shown in the supplied visual.",
      "Develop the relationship between the symbol, Dakar, the date and the event wording.",
    ],
    process: [
      {
        title: "Define the visual message",
        description:
          "The proposal brings together cues for Dakar 2026, youth and sport around one main symbol.",
      },
      {
        title: "Compose the mark and typography",
        description:
          "The star draws attention first, followed by the city and date, then the wording that identifies the event.",
      },
      {
        title: "Balance colour and contrast",
        description:
          "The five colours in the symbol stand out against a light background and dark typography to keep the design clear.",
      },
      {
        title: "Plan for variations",
        description:
          "A complete identity should also be checked at small sizes and prepared in versions suited to different formats. The supplied file shows the main composition.",
      },
    ],
    tools: [
      {
        category: "Vector design",
        name: "Adobe Illustrator",
        usage: "Build a vector logo, refine its shapes and prepare exports at different sizes.",
      },
      {
        category: "Image editing and presentation",
        name: "Adobe Photoshop",
        usage: "Prepare a presentation visual or place the logo into a raster composition.",
      },
      {
        category: "Communications variations",
        name: "Canva",
        usage: "Lay out presentation materials and social formats using the identity.",
      },
    ],
    deliverables: [
      "A proposed Dakar 2026 Youth Olympic Games logo shown in the project visual.",
      "A main composition combining the symbol, city name, date and event wording.",
    ],
    outcome:
      "The case study presents a developed visual design proposal. It is not described as the official Games identity and no institutional approval is claimed.",
    skills: [
      "Visual identity design",
      "Graphic composition",
      "Typographic hierarchy",
      "Contrast and legibility",
      "Colour and symbol systems",
    ],
    scopeNote:
      "The supplied file shows the main composition. Monochrome versions, horizontal variations and adaptations for different formats are not included; no official approval is claimed.",
    gallery: [
      { alt: "A3 poster for the Dakar 2026 Youth Olympic Games identity", label: "A3 poster" },
      { alt: "Pin badge variation of the Dakar 2026 visual identity", label: "Pin badge" },
      { alt: "Sports bag variation of the Dakar 2026 visual identity", label: "Sports bag" },
      { alt: "Access ticket for the Dakar 2026 visual identity", label: "Access ticket" },
      { alt: "Proposed logo for the Dakar 2026 Youth Olympic Games", label: "Logo proposal" },
    ],
  },
  "toktok-livraison-restauration": {
    title: "TOKTOK, a food ordering and delivery platform",
    category: "UI/UX design / Vibe coding",
    description:
      "A digital platform concept for food and delivery. TOKTOK aims to make it easier to discover restaurants, browse offers and order meals online, combining user-experience thinking with interface design.",
    imageAlt: "TOKTOK logo",
    imageLabel: "Project identity",
    imageCaption:
      "The supplied visual is the TOKTOK logo. It represents the concept's identity, not a screenshot of the platform.",
    context: "Digital food and delivery service concept",
    projectType: "Food ordering and delivery platform concept",
    presentation:
      "TOKTOK imagines a digital platform connecting customers, restaurants and a delivery service. The experience should make it easy to discover an offer, browse menus and follow a clear ordering journey.",
    problem:
      "Finding a meal can require checking several sources to compare restaurants and offers. The TOKTOK concept brings these steps into one digital journey and aims to reduce friction between discovery, menu selection and placing an order.",
    audience:
      "Customers looking for a meal, restaurants presenting their menus and offers, and the delivery service responsible for bringing orders to customers.",
    objectives: [
      "Make restaurants and their offers easier to discover.",
      "Present menus and categories clearly.",
      "Design a simple journey from choosing a restaurant to confirming an order.",
      "Make each step and each service participant's role easy to understand.",
    ],
    concept:
      "The proposed journey starts with restaurant discovery, continues with menu browsing, then guides customers through selection and confirmation. Categories should help people explore the offer without overwhelming them. This describes the intended experience; it does not mean that orders or delivery are operational.",
    role: "UI/UX design",
    responsibilities: [
      "Explore the user journey for a food and delivery platform.",
      "Help organise the interface and presentation of restaurants and offers.",
      "Design a clear ordering experience while distinguishing the concept from any feature that has actually been developed.",
    ],
    process: [
      {
        title: "Discovery and categories",
        description:
          "Organise entry points and categories to guide customers towards a selection of restaurants without making the journey complicated.",
      },
      {
        title: "Restaurant profiles and menus",
        description:
          "Present useful information and offers for comparison, then make dishes and available choices easy to browse.",
      },
      {
        title: "Selection and ordering",
        description:
          "Create a clear sequence from choosing a menu to reviewing the basket and confirming the order.",
      },
      {
        title: "UX/UI design",
        description:
          "Translate these steps into consistent screens with visible actions and understandable feedback. The supplied logo is the only interface visual available in the project folder.",
      },
    ],
    tools: [
      {
        category: "UX/UI and prototyping",
        name: "Figma",
        usage:
          "Map screens, design restaurant profiles and menus, then prototype the ordering journey.",
      },
      {
        category: "Interface structure",
        name: "HTML",
        usage: "Organise web interface content and components with semantic structure.",
      },
      {
        category: "Responsive layouts",
        name: "CSS",
        usage:
          "Adapt navigation, categories and restaurant profiles to mobile and desktop screens.",
      },
      {
        category: "Interface interactions",
        name: "JavaScript and React",
        usage: "Build interface interactions and components for a potential web version.",
      },
    ],
    deliverables: [
      "A food and delivery platform concept.",
      "UX/UI thinking around discovery, menus and the ordering journey.",
      "The supplied TOKTOK logo as an identity asset; no interface screens are included with this case study.",
    ],
    outcome:
      "TOKTOK is presented as a digital service and journey concept. The available material does not demonstrate a live product, restaurant integrations, order processing or payment.",
    skills: [
      "UX/UI design",
      "User journey mapping",
      "Information architecture",
      "Menu and category organisation",
      "Digital service design",
    ],
    scopeNote:
      "The listed tools are suitable for design and potential web development; they are not proof that they were used on TOKTOK. The project folder contains the logo, not a working interface.",
  },
  "ina-store": {
    title: "INA STORE e-commerce interface recreation",
    category: "UI/UX design / Web interface recreation",
    description:
      "A recreation of an online shop interface based on the INA STORE reference. The project explores how to observe and analyse an existing interface, structure e-commerce sections and recreate its visual language and user experience.",
    imageAlt: "INA STORE homepage from the reference PDF",
    imageLabel: "PDF reference",
    imageCaption:
      "The original “Ina Store.pdf” is embedded for reference. It documents the source design, not a screenshot of the recreated result.",
    context: "Visual reference: “Ina Store.pdf” (two pages)",
    projectType: "Interface recreation based on a reference",
    presentation:
      "INA STORE is an e-commerce interface recreation based on a two-page reference document. The first page presents the shop and its collections; the second focuses on the men's range. The study considers the structure, navigation and visual consistency of the experience.",
    problem:
      "Recreating an existing shop requires understanding its hierarchy before rebuilding its screens: distinguishing brand content, categories and products while keeping the experience easy to follow. The document is a visual reference; it does not describe the technical operation of a real shop.",
    audience:
      "Online fashion shoppers who want to browse collections, discover products and understand the brand's world.",
    objectives: [
      "Analyse the two PDF pages and their editorial structure.",
      "Recreate the visual hierarchy, navigation and main content blocks.",
      "Present the Women's, Men's and Essentials collections and organise the catalogue.",
      "Keep the manifesto, products, testimonial, newsletter and footer visually consistent.",
      "Consider a responsive adaptation without claiming that the PDF itself verifies a mobile result.",
    ],
    concept:
      "The reference combines editorial storytelling with a shopping experience: a brand banner introduces the page, collections guide discovery and products support exploration. The manifesto, testimonial and newsletter create continuity between the brand identity and the shopping journey.",
    role: "E-commerce interface recreation",
    responsibilities: [
      "Analyse the PDF reference and identify its navigation and content elements.",
      "Work on recreating an online shop interface as described in the project.",
      "Organise a consistent presentation of the shop's collections and editorial sections.",
    ],
    process: [
      {
        title: "Analyse the reference pages",
        description:
          "The homepage and men's page make it possible to compare shared navigation with content specific to a collection.",
      },
      {
        title: "Map the architecture",
        description:
          "Identify the navigation bar, banner, collections, manifesto, products, testimonial, newsletter and footer.",
      },
      {
        title: "Recreate the visual components",
        description:
          "Match proportions, alignment, typography and spacing so the brand and catalogue sections feel coherent.",
      },
      {
        title: "Adapt the layouts",
        description:
          "A responsive implementation should rearrange collections and products for phones. The supplied PDF shows a desktop reference and cannot, by itself, verify a mobile result.",
      },
    ],
    tools: [
      {
        category: "Analysis and wireframing",
        name: "Figma",
        usage:
          "Compare the reference, organise screens and prepare components or wireframes for the recreation.",
      },
      {
        category: "Web structure",
        name: "HTML",
        usage: "Build a semantic structure for navigation, collections and editorial sections.",
      },
      {
        category: "Styling and responsive design",
        name: "CSS",
        usage:
          "Recreate the visual hierarchy and adapt the product grid to different screen widths.",
      },
      {
        category: "Interactions",
        name: "JavaScript and React",
        usage:
          "Create reusable components and interface interactions if the recreation is developed for the web.",
      },
    ],
    deliverables: [
      "A visual recreation of an e-commerce interface, as described in the portfolio.",
      "The original “Ina Store.pdf”, embedded on the project page for full consultation.",
      "The reference also includes a page dedicated to the men's range.",
    ],
    outcome:
      "The project highlights reference analysis and the visual recreation of an editorial shop. The PDF documents how the pages look, but does not demonstrate a connected basket, orders or payments; it remains a visual reference, not proof of the recreated version.",
    skills: [
      "Interface analysis",
      "E-commerce page architecture",
      "Visual recreation",
      "Graphic consistency",
      "Responsive design",
    ],
    scopeNote:
      "The original “Ina Store.pdf” is embedded on this page for consultation. It is a visual reference and should not be mistaken for a screenshot of the final result or a functioning e-commerce website.",
  },
};

export type LocalizedProject = Omit<PortfolioProject, "category"> & {
  category: string;
  translations?: ProjectTranslations;
};

function unchanged<T>(current: T, original: T | undefined) {
  return original !== undefined && JSON.stringify(current) === JSON.stringify(original);
}

export function localizeProject(project: LocalizedProject, language: Language): LocalizedProject {
  if (language === "fr") return project;
  const translation = englishProjects[project.slug];
  const original = localProjects.find(({ slug }) => slug === project.slug);
  let localizedProject: LocalizedProject;

  if (!translation || !original) {
    localizedProject = { ...project, category: localizeProjectFilter(project.category, language) };
  } else {
    const { gallery: translatedGallery, ...projectCopy } = translation;
    const gallery = project.gallery?.map((item, index) => {
      const originalItem = original.gallery?.[index];
      const translatedItem = translatedGallery?.[index];
      return originalItem && translatedItem && unchanged(item, originalItem)
        ? { ...item, ...translatedItem }
        : item;
    });

    localizedProject = {
      ...project,
      title: unchanged(project.title, original.title) ? projectCopy.title : project.title,
      category: unchanged(project.category, original.category)
        ? projectCopy.category
        : localizeProjectFilter(project.category, language),
      description: unchanged(project.description, original.description)
        ? projectCopy.description
        : project.description,
      imageAlt: unchanged(project.imageAlt, original.imageAlt)
        ? projectCopy.imageAlt
        : project.imageAlt,
      imageLabel: unchanged(project.imageLabel, original.imageLabel)
        ? projectCopy.imageLabel
        : project.imageLabel,
      imageCaption: unchanged(project.imageCaption, original.imageCaption)
        ? projectCopy.imageCaption
        : project.imageCaption,
      context: unchanged(project.context, original.context) ? projectCopy.context : project.context,
      projectType: unchanged(project.projectType, original.projectType)
        ? projectCopy.projectType
        : project.projectType,
      presentation: unchanged(project.presentation, original.presentation)
        ? projectCopy.presentation
        : project.presentation,
      problem: unchanged(project.problem, original.problem) ? projectCopy.problem : project.problem,
      audience: unchanged(project.audience, original.audience)
        ? projectCopy.audience
        : project.audience,
      objectives: unchanged(project.objectives, original.objectives)
        ? projectCopy.objectives
        : project.objectives,
      concept: unchanged(project.concept, original.concept) ? projectCopy.concept : project.concept,
      role: unchanged(project.role, original.role) ? projectCopy.role : project.role,
      responsibilities: unchanged(project.responsibilities, original.responsibilities)
        ? projectCopy.responsibilities
        : project.responsibilities,
      process: unchanged(project.process, original.process) ? projectCopy.process : project.process,
      tools: unchanged(project.tools, original.tools) ? projectCopy.tools : project.tools,
      deliverables: unchanged(project.deliverables, original.deliverables)
        ? projectCopy.deliverables
        : project.deliverables,
      outcome: unchanged(project.outcome, original.outcome) ? projectCopy.outcome : project.outcome,
      skills: unchanged(project.skills, original.skills) ? projectCopy.skills : project.skills,
      scopeNote: unchanged(project.scopeNote, original.scopeNote)
        ? projectCopy.scopeNote
        : project.scopeNote,
      ...(gallery ? { gallery } : {}),
    };
  }

  const explicitTranslation = project.translations?.en;
  if (!explicitTranslation) return localizedProject;

  return {
    ...localizedProject,
    title: explicitTranslation.title ?? localizedProject.title,
    category: explicitTranslation.category ?? localizedProject.category,
    description: explicitTranslation.short_description ?? localizedProject.description,
    presentation: explicitTranslation.description ?? localizedProject.presentation,
    context: explicitTranslation.context ?? localizedProject.context,
    audience: explicitTranslation.target_audience ?? localizedProject.audience,
  };
}

export function localizeSkill<T extends { title: string; description: string }>(
  skill: T,
  language: Language,
): Omit<T, "title" | "description"> & { title: string; description: string } {
  if (language === "fr") return { ...skill };
  const translation = englishSkills[skill.title];
  const original = localSkills.find((item) => item.title === skill.title);
  if (!translation || !original || !unchanged(skill.description, original.description)) {
    return { ...skill };
  }
  return { ...skill, ...translation };
}

export function localizeTimeline<T extends { title: string; place: string }>(
  item: T,
  language: Language,
): Omit<T, "title" | "place"> & { title: string; place: string } {
  if (language === "fr") return { ...item };
  const translation = englishTimeline[item.title];
  const original = localTimeline.find((entry) => entry.title === item.title);
  if (!translation || !original) return { ...item };
  return {
    ...item,
    title: unchanged(item.title, original.title) ? translation.title : item.title,
    place: unchanged(item.place, original.place) ? translation.place : item.place,
  };
}

export function resolveTimelineKind(
  title: string,
  kind: "experience" | "formation" | null,
): "experience" | "formation" {
  return kind ?? localTimeline.find((item) => item.title === title)?.kind ?? "experience";
}

const englishSkills: Record<string, { title: string; description: string }> = {
  "Communication digitale": {
    title: "Digital communication",
    description:
      "Community management, content creation and social media management with Meta Business Suite, Agorapulse and Metricool.",
  },
  "Design graphique": {
    title: "Graphic design",
    description:
      "Visual identities and communications materials with Canva, Adobe Photoshop, Adobe Illustrator and Figma.",
  },
  Audiovisuel: {
    title: "Audiovisual production",
    description:
      "Video production and editing with Adobe Premiere Pro, DaVinci, CapCut and Filmora.",
  },
  "UI Design": {
    title: "UI design",
    description: "Interface and mock-up design with Figma.",
  },
  "UX Design": {
    title: "UX design",
    description: "User needs, journeys and wireframes with Figma and Balsamiq.",
  },
  "Gestion de projets digitaux": {
    title: "Digital project management",
    description:
      "Digital project planning and tracking with Trello, Miro, Jira, ClickUp, Monday and Slack.",
  },
  "Vibe Coding, Low-Code et No-Code": {
    title: "Vibe coding, low-code and no-code",
    description:
      "Artificial intelligence and content creation with ChatGPT, Claude AI, Google Gemini, Google Flow and Grok.",
  },
};

const englishTimeline: Record<string, { title: string; place: string }> = {
  "Référent Digital": {
    title: "Digital Specialist",
    place: "Orange Digital Center, Dakar",
  },
  "Gestionnaire d’hôtel-résidence": {
    title: "Hotel residence manager",
    place: "Le Ndiouwar Hotel Residence, Fatick",
  },
  "Licence en Sciences juridiques et politiques": {
    title: "Bachelor's degree in Legal and Political Science",
    place: "Cheikh Anta Diop University (UCAD), Dakar",
  },
  "Baccalauréat L2, mention Assez bien": {
    title: "L2 Baccalaureate, Good honours",
    place: "Lycée Coumba Ndoffène Diouf, Fatick, Senegal",
  },
  "Hôtesse d’accueil": {
    title: "Receptionist",
    place: "Chez Tatie Restaurant, Fatick",
  },
};

export function localizeProjectFilter(category: string, language: Language) {
  const translatedCategory = Object.entries(messages[language].projects.filters).find(
    ([sourceCategory]) => sourceCategory === category,
  )?.[1];
  return translatedCategory ?? category;
}
