import { z } from 'zod';

export const portraitUrl = '/images/photoprofile.png';
export const logoUrl = '/images/favicon.png';

export const navigation = [
  { id: 'accueil', label: 'Accueil' },
  { id: 'a-propos', label: 'À propos' },
  { id: 'competences', label: 'Compétences' },
  { id: 'projets', label: 'Projets' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'contact', label: 'Contact' },
] as const;

export const skills = [
  { title: 'Communication digitale', icon: 'communication', description: 'Community management, création de contenus et animation des réseaux sociaux avec Meta Business Suite, Agorapulse et Metricool.' },
  { title: 'Design graphique', icon: 'design', description: 'Identités visuelles et supports de communication avec Canva, Adobe Photoshop, Adobe Illustrator et Figma.' },
  { title: 'Audiovisuel', icon: 'video', description: 'Production et montage vidéo avec Adobe Premiere Pro, DaVinci, CapCut et Filmora.' },
  { title: 'UI Design', icon: 'ui', description: 'Conception d’interfaces et de maquettes avec Figma.' },
  { title: 'UX Design', icon: 'ux', description: 'Compréhension des besoins, parcours utilisateurs et wireframes avec Figma et Balsamiq.' },
  { title: 'Gestion de projets digitaux', icon: 'project', description: 'Organisation et suivi de projets numériques avec Trello, Miro, Jira, ClickUp, Monday et Slack.' },
  { title: 'Vibe Coding, Low-Code et No-Code', icon: 'code', description: 'Intelligence artificielle et création de contenu avec ChatGPT, Claude AI, Google Gemini, Google Flow et Grok.' },
] as const;

export type ProjectCategory = 'Tous' | 'Design graphique' | 'UI / UX Design' | 'Audiovisuel' | 'Identité visuelle / Design graphique' | 'UI/UX Design / Vibe Coding' | "UI/UX Design / Reproduction d'interface web";
export const projectFilters: ProjectCategory[] = ['Tous', 'Design graphique', 'UI / UX Design', 'Audiovisuel', 'Identité visuelle / Design graphique', 'UI/UX Design / Vibe Coding', "UI/UX Design / Reproduction d'interface web"];
export interface PortfolioProject {
  slug: string;
  title: string;
  category: Exclude<ProjectCategory, 'Tous'>;
  description: string;
  image: string;
  imageAlt: string;
  gallery?: { src: string; alt: string; label: string }[];
  imageLabel: string;
  imageCaption: string;
  /** true tant que le visuel est une illustration et non une image du projet réel */
  provisional: boolean;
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
}
export const projects: PortfolioProject[] = [
  {
    slug: 'welcome-joj-dakar-2026',
    title: 'JANT JOJ, application touristique, culturelle et solidaire',
    category: 'UI / UX Design',
    description: 'Conception collective d’une application liée aux Jeux Olympiques de la Jeunesse Dakar 2026, articulée autour de la mobilité, de la découverte du patrimoine, de la visibilité des acteurs locaux et de l’entraide.',
    image: '/images/Logojantjoj.jpeg',
    imageAlt: 'Logo JANT JOJ, la Teranga en action',
    gallery: [
      { src: '/images/Logojantjoj.jpeg', alt: 'Logo JANT JOJ, la Teranga en action', label: 'Logo JANT JOJ' },
      { src: '/images/WhatsApp Image 2026-04-28 at 09.26.59.jpeg', alt: 'Visuel complémentaire du projet JANT JOJ, partagé le 28 avril 2026', label: 'Visuel JANT JOJ — 28 avril 2026' },
      { src: '/images/WhatsApp Image 2026-04-28 at 09.26.59 (1).jpeg', alt: 'Second visuel complémentaire du projet JANT JOJ, partagé le 28 avril 2026', label: 'Visuel JANT JOJ — 28 avril 2026 (2)' },
      { src: '/images/WhatsApp Image 2026-05-02 at 18.49.48.jpeg', alt: 'Visuel complémentaire du projet JANT JOJ, partagé le 2 mai 2026', label: 'Visuel JANT JOJ — 2 mai 2026, 18 h 49' },
      { src: '/images/WhatsApp Image 2026-05-02 at 18.49.49.jpeg', alt: 'Second visuel complémentaire du projet JANT JOJ, partagé le 2 mai 2026', label: 'Visuel JANT JOJ — 2 mai 2026, 18 h 49 (2)' },
    ],
    imageLabel: 'Visuel associé',
    imageCaption: 'Le visuel associé à cette fiche est le logo JANT JOJ. Il illustre l’identité du projet et non une capture de l’interface de l’application.',
    provisional: false,
    context: 'Sonatel Academy – Orange Digital Center (2026)',
    projectType: 'Projet numérique collectif à vocation touristique, culturelle et solidaire',
    presentation: 'JANT JOJ est le concept collectif d’une application numérique imaginée pour accompagner les Jeux Olympiques de la Jeunesse Dakar 2026. Sa vision dépasse l’information pratique liée aux compétitions : elle cherche à faciliter l’accueil et les déplacements des visiteurs tout en leur donnant des moyens de découvrir le Sénégal, son patrimoine et ses talents locaux. Le projet associe ainsi expérience événementielle, valorisation du territoire et entraide.',
    problem: 'Pendant un événement international, visiteurs et spectateurs doivent s’orienter et rejoindre différents sites, tandis que les informations touristiques et les offres locales peuvent être dispersées. JANT JOJ répond à ce défi de conception en réunissant dans une même proposition des repères de mobilité, des ressources culturelles, la découverte d’activités locales et un volet de solidarité. L’enjeu est de rendre ces services complémentaires compréhensibles sans réduire l’application à un simple outil de déplacement.',
    audience: 'Le projet s’adresse aux visiteurs et spectateurs des JOJ qui souhaitent s’orienter, découvrir le Sénégal ou obtenir de l’aide. Il concerne également les artisans, les artistes et les entrepreneurs locaux qui peuvent présenter leurs activités et services, ainsi que les volontaires et personnes disponibles pour accompagner quelqu’un qui signale un besoin.',
    objectives: [
      'Aider les visiteurs à comprendre les options de déplacement selon les zones et à rejoindre les sites de compétition.',
      'Donner de la visibilité aux artisans, artistes et entrepreneurs locaux auprès du public des Jeux.',
      'Relier la découverte des sites historiques à des informations culturelles et aux activités locales à proximité.',
      'Proposer un principe d’entraide permettant de signaler un besoin d’assistance dans une zone et de mobiliser une personne disponible à proximité.',
      'Valoriser une expérience d’accueil qui conjugue événement, découverte du Sénégal et solidarité.',
    ],
    concept: 'La proposition s’organise autour de quatre volets complémentaires. Le volet mobilité regroupe les itinéraires, les moyens de transport disponibles par zone et les indications pour rejoindre les sites des compétitions. Le volet dédié aux acteurs locaux leur permet de proposer leurs activités et services afin que les visiteurs découvrent les savoir-faire et l’entrepreneuriat sénégalais. Le volet patrimoine présente des sites historiques, leur histoire et les activités locales proposées dans leurs environs. Enfin, le volet entraide permet à une personne qui a besoin d’accompagnement dans une zone de signaler sa demande afin qu’un volontaire ou une personne disponible à proximité puisse lui venir en aide. Ensemble, ces services donnent au projet sa dimension touristique, culturelle, économique et solidaire.',
    role: 'Contribution à la conception d’un projet numérique collectif',
    responsibilities: [
      'Prendre part à la réflexion collective sur la vision et les services de l’application.',
      'Contribuer à l’organisation des besoins en quatre volets identifiables pour les différents publics.',
      'Mobiliser une approche centrée sur la compréhension des besoins et la clarté des parcours.',
    ],
    process: [
      { title: 'Choisir un besoin et s’orienter', description: 'Le parcours envisagé commence par une entrée claire vers les quatre services. Le visiteur peut ainsi se diriger vers la mobilité, les activités locales, le patrimoine ou l’entraide selon sa situation, plutôt que de parcourir un contenu unique et indifférencié.' },
      { title: 'Mobilité et itinéraires', description: 'La personne consulte les itinéraires et les moyens de transport disponibles dans sa zone, puis repère comment rejoindre le site accueillant une compétition. L’objectif de conception est de rendre les indications utiles faciles à trouver et à suivre; aucun service cartographique ou guidage opérationnel n’est attesté par les éléments disponibles.' },
      { title: 'Artisans, artistes et entrepreneurs locaux', description: 'Les acteurs locaux peuvent proposer leurs activités et services au sein de la plateforme. Le visiteur explore ces propositions pour découvrir des savoir-faire et initiatives sénégalaises. Le concept prévoit leur mise en visibilité, sans établir qu’une réservation ou une transaction en ligne soit disponible.' },
      { title: 'Patrimoine historique et culturel', description: 'Le parcours met en avant des sites historiques de Dakar et du Sénégal, avec des informations sur leur histoire. Il relie cette découverte aux activités proposées dans les environs par des artisans et acteurs locaux, afin de rapprocher visite culturelle et économie de proximité.' },
      { title: 'Entraide et solidarité', description: 'Une personne ayant besoin d’assistance ou d’accompagnement signale son besoin dans une zone. Un volontaire ou une personne disponible à proximité peut alors proposer son aide. Il s’agit du principe de service décrit dans la conception, et non d’une fonctionnalité dont le déploiement technique est confirmé.' },
      { title: 'Organiser l’expérience UX/UI', description: 'La logique de navigation doit rendre les quatre volets reconnaissables, garder des intitulés explicites et permettre de passer d’un besoin à l’information correspondante. Une hiérarchie visuelle lisible, des repères cohérents, des textes compréhensibles et une attention aux petits écrans sont des principes adaptés aux publics variés du projet.' },
    ],
    tools: [
      { category: 'Conception UX/UI', name: 'Figma', usage: 'Créer des wireframes, organiser les écrans correspondant aux quatre volets et représenter les parcours envisagés dans une maquette ou un prototype.' },
      { category: 'Ateliers collaboratifs', name: 'Miro', usage: 'Cartographier les besoins des visiteurs et acteurs locaux, structurer l’information et faciliter la réflexion collective sur les parcours.' },
      { category: 'Technologies de développement envisagées', name: 'HTML, CSS et JavaScript', usage: 'Constituer une base web pour structurer les interfaces, leur présentation responsive et les interactions côté navigateur, si le concept devait être développé en application web.' },
      { category: 'Technologie de développement envisagée', name: 'React', usage: 'Construire une interface web à partir de composants réutilisables, par exemple pour présenter les catégories de services et leurs contenus.' },
    ],
    deliverables: [
      'Concept collectif d’application numérique autour des JOJ Dakar 2026, organisé autour de la mobilité, de la promotion des acteurs locaux, du patrimoine et de l’entraide.',
      'Logo JANT JOJ disponible comme visuel associé à la fiche.',
    ],
    outcome: 'JANT JOJ propose une expérience d’accueil qui relie orientation pendant les Jeux, tourisme culturel, visibilité de l’entrepreneuriat local et solidarité. Les éléments disponibles permettent de présenter la vision du projet et ses quatre services; ils ne démontrent pas la mise en production de l’application, l’existence d’un prototype final, des tests utilisateurs ou des résultats mesurés.',
    skills: ['Conception UX/UI', 'Architecture de l’information', 'Conception de parcours multiservices', 'Prise en compte de publics variés', 'Valorisation du patrimoine et des acteurs locaux', 'Travail en équipe'],
    scopeNote: 'Les quatre volets sont présentés comme des services prévus dans la conception. Le dossier atteste le concept collectif et fournit le logo JANT JOJ comme visuel associé, mais ne permet pas de confirmer une application opérationnelle, des itinéraires calculés, une mise en relation automatisée ou des demandes d’assistance traitées en production. Figma, Miro, HTML, CSS, JavaScript et React sont des outils et technologies adaptés, et non des usages attestés pour ce projet.',
  },
  {
    slug: 'kakatar',
    title: 'KAKATAR, agence de communication',
    category: 'Design graphique',
    description: 'Création d’un concept d’agence de communication dans le cadre du module Community Management : identité de marque, stratégie digitale, réseaux sociaux et calendrier éditorial.',
    image: '/images/kakatar.jpeg',
    imageAlt: 'Identité visuelle de KAKATAR',
    gallery: [
      { src: '/images/kakatar.jpeg', alt: 'Identité visuelle de KAKATAR', label: 'Identité visuelle KAKATAR' },
      { src: '/images/affiche ultiime.jpg.jpeg', alt: 'Affiche complémentaire du projet KAKATAR', label: 'Affiche KAKATAR' },
      { src: '/images/CARROUSSEL 1.png', alt: 'Visuel de carrousel du projet KAKATAR', label: 'Carrousel KAKATAR — 1' },
    ],
    imageLabel: 'Identité visuelle',
    imageCaption: 'Visuel de l’identité de marque KAKATAR associé à la fiche.',
    provisional: false,
    context: 'Sonatel Academy – Orange Digital Center (2026)',
    projectType: 'Projet de formation — module Community Management',
    presentation: 'KAKATAR est un concept d’agence de communication élaboré dans le cadre du module Community Management. Le projet articule une identité de marque, une réflexion de stratégie digitale, une présence sur les réseaux sociaux et une organisation éditoriale.',
    problem: 'Une agence doit rendre son offre compréhensible et reconnaître sa marque sur l’ensemble de ses supports. KAKATAR travaille cette cohérence entre concept, identité visuelle et prise de parole numérique, plutôt que de présenter des résultats commerciaux.',
    audience: 'Le concept s’adresse aux marques et aux organisations qui souhaitent clarifier leur image et structurer leur communication digitale.',
    objectives: [
      'Définir un concept et un positionnement lisibles pour l’agence.',
      'Créer une identité de marque cohérente avec sa proposition de valeur.',
      'Structurer des axes de communication et une présence sur les réseaux.',
      'Planifier les publications dans un calendrier éditorial.',
    ],
    concept: 'La proposition de valeur de KAKATAR repose sur une communication pensée comme un ensemble cohérent : une marque identifiable, des contenus adaptés aux réseaux et une planification éditoriale. Les services présentés dans le projet couvrent l’identité de marque, la stratégie digitale et le Community Management; ils décrivent un concept de travail, pas une agence dont l’activité commerciale serait démontrée.',
    role: 'Création du concept d’agence',
    responsibilities: [
      'Développer le concept de l’agence et son univers de marque.',
      'Réfléchir au positionnement et à la cohérence de la communication digitale.',
      'Organiser les sujets et le rythme des prises de parole dans un calendrier éditorial.',
    ],
    process: [
      { title: 'Définir le concept et le positionnement', description: 'Clarifier la place de l’agence, sa proposition de valeur et la manière dont elle souhaite être perçue.' },
      { title: 'Construire l’identité de marque', description: 'Créer des repères visuels et éditoriaux capables de rendre la marque reconnaissable et cohérente.' },
      { title: 'Structurer l’offre de communication', description: 'Relier l’identité, la stratégie digitale, les réseaux sociaux et le Community Management dans une présentation lisible des services.' },
      { title: 'Planifier la prise de parole', description: 'Organiser des idées de contenus et leur publication dans un calendrier éditorial, avec un rythme régulier et des thèmes cohérents.' },
    ],
    tools: [
      { category: 'Identité et supports visuels', name: 'Canva', usage: 'Décliner une identité en supports de communication et visuels adaptés aux formats sociaux.' },
      { category: 'Création vectorielle', name: 'Adobe Illustrator', usage: 'Construire ou ajuster des éléments graphiques et des logos vectoriels.' },
      { category: 'Retouche et composition', name: 'Adobe Photoshop', usage: 'Préparer des images et composer des visuels de campagne.' },
      { category: 'Publication et suivi social', name: 'Meta Business Suite', usage: 'Planifier des publications et suivre leur diffusion sur les plateformes Meta.' },
    ],
    deliverables: [
      'Concept et identité de marque KAKATAR.',
      'Axes de stratégie digitale et de présence sur les réseaux sociaux.',
      'Calendrier éditorial destiné à organiser les contenus.',
    ],
    outcome: 'Le résultat est un concept d’agence accompagné d’une direction de marque et d’une organisation de communication. La réalisation valorise la structuration éditoriale; elle ne revendique ni clientèle réelle, ni chiffre d’affaires, ni performance de campagne.',
    skills: ['Positionnement de marque', 'Identité visuelle', 'Stratégie digitale', 'Community Management', 'Calendrier éditorial'],
    scopeNote: 'KAKATAR est présenté comme un projet de conception réalisé en formation. Les éléments décrivent une proposition de communication et ne constituent pas des résultats commerciaux ou des campagnes mesurées.',
  },
  {
    slug: 'projet-audiovisuel-clip',
    title: 'Projet audiovisuel, réalisation d’un clip',
    category: 'Audiovisuel',
    description: 'Participation à la réalisation d’un clip dans le cadre du module audiovisuel, avec mise en pratique des techniques de production vidéo.',
    image: '/images/AFFICHELEGET.png',
    imageAlt: 'Affiche du projet audiovisuel LEGET',
    imageLabel: 'Affiche associée',
    imageCaption: 'Affiche LEGET associée au projet audiovisuel; les informations imprimées sur le visuel décrivent une sortie annoncée.',
    provisional: false,
    context: 'Sonatel Academy – Orange Digital Center (2026)',
    projectType: 'Projet de formation en audiovisuel',
    presentation: 'Cette réalisation s’inscrit dans le module audiovisuel de la formation Référent Digital. Le projet porte sur un clip intitulé LEGET; l’affiche associée donne à voir son univers promotionnel et les informations de sortie annoncées.',
    problem: 'Un clip doit traduire une intention en narration visuelle : choisir ce que le public voit, organiser les séquences et construire une progression soutenue par le rythme et le son. Le travail s’inscrit dans l’apprentissage de cette chaîne de production.',
    audience: 'Le clip vise les spectateurs qui découvrent une création audiovisuelle et son univers à travers l’image, le récit et le support promotionnel.',
    objectives: [
      'Prendre part à la réalisation d’un clip dans un cadre de formation.',
      'Mettre en pratique les principes de préparation, de production et de postproduction audiovisuelle.',
      'Donner une cohérence visuelle au projet et à sa communication.',
    ],
    concept: 'L’affiche LEGET installe un registre dramatique : fond sombre, typographie rouge fortement contrastée, portrait, roses et effets de feu. Cette lecture visuelle crée une tension et une atmosphère avant le visionnage. Elle constitue un repère de l’univers du projet; elle ne suffit pas à attribuer à une personne les choix de tournage ou de montage.',
    role: 'Participation à la réalisation',
    responsibilities: [
      'Participer au projet de réalisation du clip dans le cadre du module audiovisuel.',
      'Mobiliser les techniques de production vidéo travaillées pendant la formation.',
    ],
    process: [
      { title: 'Préparation et intention', description: 'Définir le sujet, l’atmosphère et la progression du clip permet de préparer une narration visuelle cohérente. Le visuel LEGET donne un repère d’ambiance au projet.' },
      { title: 'Conception des scènes', description: 'Le découpage en plans et en séquences organise ce que le spectateur découvre et guide son attention au fil du récit.' },
      { title: 'Production', description: 'Le tournage traduit cette intention en images, en tenant compte des scènes, des cadrages, de la lumière et de la continuité.' },
      { title: 'Montage et finalisation', description: 'Le montage assemble les séquences et règle le rythme; le travail sonore et les finitions renforcent la cohérence du rendu.' },
    ],
    tools: [
      { category: 'Montage et assemblage', name: 'Adobe Premiere Pro', usage: 'Trier les séquences, construire le montage, régler le rythme et préparer l’export du clip.' },
      { category: 'Motion design et habillage', name: 'Adobe After Effects', usage: 'Créer des titres animés et des éléments graphiques lorsque le projet en a besoin.' },
    ],
    deliverables: [
      'Participation à la réalisation d’un clip dans le cadre de la formation.',
      'Affiche LEGET associée à la fiche; elle comporte une date de sortie et plusieurs logos de plateformes de diffusion.',
    ],
    outcome: 'Le projet met en valeur une expérience de réalisation audiovisuelle et un univers de communication identifiable. L’affiche mentionne une sortie et des plateformes; ces indications ne constituent pas une preuve de mise en ligne ni un résultat d’audience.',
    skills: ['Narration visuelle', 'Compréhension des étapes de production', 'Sens du rythme et de la continuité', 'Lecture d’un univers visuel'],
    scopeNote: 'La fiche décrit une participation à la réalisation au niveau du projet. Elle ne s’attribue pas individuellement le cadrage, le tournage, le montage ou le traitement sonore faute d’éléments de répartition; l’affiche est le livrable visuel actuellement disponible.',
  },
  {
    slug: 'logo-joj-dakar-2026',
    title: 'Création du logo JOJ Dakar 2026',
    category: 'Identité visuelle / Design graphique',
    description: 'Conception d’une proposition de logo pour les Jeux Olympiques de la Jeunesse Dakar 2026. Ce travail met en valeur la création graphique, la composition visuelle et l’utilisation des couleurs et symboles associés à l’événement.',
    image: '/images/WhatsApp Image 2026-07-05 at 18.30.08.jpeg',
    imageAlt: 'Proposition de logo JOJ Dakar 2026',
    gallery: [
      { src: '/images/AFFICHE A3.png', alt: 'Affiche A3 de l’identité visuelle JOJ Dakar 2026', label: 'Affiche A3' },
      { src: '/images/PINS.jpg', alt: 'Déclinaison en pins de l’identité visuelle JOJ Dakar 2026', label: 'Pins' },
      { src: '/images/SAC DE SPORT.jpg', alt: 'Déclinaison sur un sac de sport de l’identité visuelle JOJ Dakar 2026', label: 'Sac de sport' },
      { src: "/images/TICKET D'ACCES.jpg", alt: 'Ticket d’accès de l’identité visuelle JOJ Dakar 2026', label: 'Ticket d’accès' },
      { src: '/images/WhatsApp Image 2026-07-05 at 18.30.08.jpeg', alt: 'Proposition de logo JOJ Dakar 2026', label: 'Proposition de logo JOJ Dakar 2026' },
    ],
    imageLabel: 'Proposition de logo',
    imageCaption: 'Proposition graphique fournie pour le projet; elle est présentée comme un travail de création et non comme un logo officiellement validé.',
    provisional: false,
    context: 'JOJ Dakar 2026',
    projectType: 'Proposition d’identité visuelle',
    presentation: 'Cette réalisation graphique propose un signe visuel pour les Jeux Olympiques de la Jeunesse Dakar 2026. Le travail porte sur la composition d’un logo et sur la relation entre le symbole, la typographie et les mentions de l’événement.',
    problem: 'Le défi consiste à réunir plusieurs repères — l’événement, Dakar, la jeunesse et le sport — dans une composition immédiatement lisible. Le symbole doit rester identifiable à côté du nom et de la date.',
    audience: 'Le visuel s’adresse au public des Jeux et aux personnes qui découvrent l’événement à travers ses supports de communication.',
    objectives: [
      'Créer une proposition de logo associée aux JOJ Dakar 2026.',
      'Associer des symboles sportifs et événementiels dans un signe mémorisable.',
      'Hiérarchiser le symbole, le nom de la ville et la date pour préserver la lisibilité.',
    ],
    concept: 'La composition visible place une étoile multicolore au-dessus de « DAKAR 2026 », puis précise l’événement avec « Jeux Olympiques de la Jeunesse ». Les anneaux et le cartouche « Youth Olympic Games » apportent des repères sportifs et internationaux. Le contraste entre le symbole coloré, le texte noir et le fond clair facilite la lecture à distance.',
    role: 'Création d’une proposition de logo',
    responsibilities: [
      'Concevoir la proposition graphique présentée dans le visuel fourni.',
      'Travailler la relation entre le symbole, le nom de Dakar, la date et les mentions de l’événement.',
    ],
    process: [
      { title: 'Définir le message visuel', description: 'La proposition articule les repères de Dakar 2026, de la jeunesse et du sport autour d’un symbole principal.' },
      { title: 'Composer le signe et la typographie', description: 'L’étoile attire d’abord le regard; le nom et la date viennent ensuite, suivis des mentions qui précisent l’événement.' },
      { title: 'Équilibrer couleur et contraste', description: 'Les cinq couleurs du symbole se détachent d’un fond clair et d’une typographie sombre, pour préserver une lecture nette.' },
      { title: 'Prévoir les déclinaisons', description: 'Pour une identité complète, le logo doit aussi être vérifié à petite taille et préparé en variantes adaptées aux supports. Le fichier fourni montre la composition principale.' },
    ],
    tools: [
      { category: 'Création vectorielle', name: 'Adobe Illustrator', usage: 'Construire un logo vectoriel, ajuster ses formes et préparer des exports de différentes tailles.' },
      { category: 'Retouche et présentation', name: 'Adobe Photoshop', usage: 'Préparer un visuel de présentation ou intégrer le logo dans une composition raster.' },
      { category: 'Déclinaisons de communication', name: 'Canva', usage: 'Mettre en page des supports de présentation et des formats sociaux à partir de l’identité.' },
    ],
    deliverables: [
      'Proposition graphique de logo JOJ Dakar 2026, visible dans l’image du projet.',
      'Composition principale avec symbole, nom de la ville, date et mentions de l’événement.',
    ],
    outcome: 'La fiche présente une proposition aboutie comme exercice de création visuelle. Elle ne la désigne pas comme l’identité officielle des Jeux et ne revendique pas de validation institutionnelle.',
    skills: ['Création d’identité visuelle', 'Composition graphique', 'Hiérarchie typographique', 'Contraste et lisibilité', 'Système de couleurs et de symboles'],
    scopeNote: 'Le fichier fourni présente une composition principale. Les versions monochromes, les variantes horizontales et les déclinaisons par support ne sont pas montrées; aucune approbation officielle n’est revendiquée.',
  },
  {
    slug: 'toktok-livraison-restauration',
    title: 'TOKTOK, plateforme de livraison et de restauration',
    category: 'UI/UX Design / Vibe Coding',
    description: 'Conception d’un projet de plateforme digitale dédiée à la restauration et à la livraison. TOKTOK vise à faciliter la découverte des restaurants, la consultation des offres et la commande de repas en ligne. Le projet associe réflexion sur l’expérience utilisateur et conception d’une interface digitale.',
    image: '/images/LOGO TOK TOK.jpg',
    imageAlt: 'Logo TOKTOK',
    imageLabel: 'Identité du projet',
    imageCaption: 'Le visuel fourni est le logo TOKTOK; il présente l’identité du concept, pas une capture d’écran de la plateforme.',
    provisional: false,
    context: 'Conception d’un projet digital de restauration et livraison',
    projectType: 'Concept de plateforme de livraison et de restauration',
    presentation: 'TOKTOK imagine une plateforme numérique qui rapproche les clients, les restaurants et le service de livraison. L’expérience doit permettre de découvrir une offre, de consulter les menus et de parcourir un processus de commande compréhensible.',
    problem: 'La recherche d’un repas peut obliger à consulter plusieurs sources pour comparer restaurants et offres. Le concept TOKTOK rassemble ces étapes dans un parcours numérique et cherche à réduire les hésitations entre découverte, choix du menu et commande.',
    audience: 'Clients qui recherchent un repas, restaurants qui présentent leurs menus et offres, et service de livraison chargé d’acheminer les commandes.',
    objectives: [
      'Rendre les restaurants et leurs offres plus faciles à découvrir.',
      'Organiser les menus et catégories de manière lisible.',
      'Concevoir un parcours de commande simple, du choix d’un restaurant à la validation.',
      'Faire comprendre les étapes et le rôle de chaque intervenant du service.',
    ],
    concept: 'Le parcours cible commence par la découverte de restaurants, se poursuit par la consultation des menus, puis guide le client vers la sélection et la validation de son choix. Les catégories doivent aider à parcourir l’offre sans surcharge. Cette logique décrit l’expérience visée; elle ne signifie pas que les commandes ou la livraison sont déjà opérationnelles.',
    role: 'Conception UI/UX',
    responsibilities: [
      'Réfléchir au parcours utilisateur d’une plateforme de restauration et de livraison.',
      'Contribuer à l’organisation de l’interface et à la présentation des restaurants et des offres.',
      'Concevoir une expérience de commande compréhensible, en distinguant le parcours imaginé de toute fonctionnalité réellement développée.',
    ],
    process: [
      { title: 'Découverte et catégories', description: 'Organiser les entrées de navigation et les catégories pour guider le client vers une sélection de restaurants sans rendre le parcours complexe.' },
      { title: 'Fiche restaurant et menu', description: 'Présenter les informations et les offres de façon à faciliter la comparaison, puis rendre les plats et choix disponibles faciles à parcourir.' },
      { title: 'Sélection et commande', description: 'Construire un enchaînement lisible entre le choix du menu, la vérification du panier et la validation de la commande.' },
      { title: 'Conception UX/UI', description: 'Traduire ces étapes en écrans cohérents, avec des actions visibles et des retours compréhensibles. Le logo fourni est le seul visuel d’interface disponible dans le dossier.' },
    ],
    tools: [
      { category: 'UX/UI et prototypage', name: 'Figma', usage: 'Cartographier les écrans, concevoir les fiches restaurant et menus, puis simuler le parcours de commande.' },
      { category: 'Structure de l’interface', name: 'HTML', usage: 'Organiser les contenus et composants d’une interface web avec une structure sémantique.' },
      { category: 'Mise en page responsive', name: 'CSS', usage: 'Adapter la navigation, les catégories et les fiches aux écrans mobiles et ordinateurs.' },
      { category: 'Interactions côté interface', name: 'JavaScript et React', usage: 'Construire des interactions et composants d’interface dans une éventuelle version web.' },
    ],
    deliverables: [
      'Concept de plateforme de restauration et livraison.',
      'Réflexion UX/UI autour de la découverte, des menus et du parcours de commande.',
      'Logo TOKTOK fourni comme support d’identité; aucune interface visuelle n’est jointe à la fiche.',
    ],
    outcome: 'TOKTOK est présenté comme un concept de service et de parcours numérique. Les éléments disponibles ne démontrent pas de version opérationnelle, d’intégration de restaurants, de traitement de commandes ou de paiement.',
    skills: ['Conception UX/UI', 'Cartographie de parcours', 'Architecture de l’information', 'Organisation de menus et catégories', 'Conception de service numérique'],
    scopeNote: 'Les outils listés sont des solutions adaptées à la conception et à une éventuelle réalisation web; ils ne constituent pas une preuve d’utilisation sur TOKTOK. Le dossier montre le logo, pas une interface fonctionnelle.',
  },
  {
    slug: 'ina-store',
    title: "Reproduction de l'interface e-commerce INA STORE",
    category: "UI/UX Design / Reproduction d'interface web",
    description: 'Réalisation d’un travail de reproduction d’une interface de boutique en ligne à partir de la maquette INA STORE. Ce projet met en avant l’observation et l’analyse d’une interface existante, la structuration des différentes sections d’un site e-commerce et la reproduction de son univers visuel et de son expérience utilisateur.',
    image: '/images/ina-store-preview.png',
    imageAlt: 'Page d’accueil INA STORE extraite du PDF de référence',
    imageLabel: 'Référence PDF',
    imageCaption: 'Visionneuse intégrée du document original « Ina Store.pdf »; le PDF constitue la référence du projet et non une capture du résultat reproduit.',
    provisional: false,
    context: 'Référence visuelle : PDF « Ina Store.pdf » (deux pages)',
    projectType: 'Reproduction d’interface à partir d’une référence',
    presentation: 'INA STORE est un travail de reproduction d’interface e-commerce réalisé à partir d’un document de référence de deux pages. La première présente la boutique et ses collections; la seconde développe la ligne masculine. L’étude porte sur la structure, la navigation et la cohérence visuelle de l’ensemble.',
    problem: 'La reproduction d’une boutique existante demande de comprendre sa hiérarchie avant de refaire ses écrans : distinguer les contenus de marque, les catégories et les produits, puis conserver une lecture fluide. La référence sert de modèle visuel; elle ne décrit pas le fonctionnement technique d’une boutique réelle.',
    audience: 'Visiteurs d’une boutique de mode en ligne qui souhaitent parcourir les collections, découvrir les produits et comprendre l’univers de la marque.',
    objectives: [
      'Analyser les deux pages du PDF et leur organisation éditoriale.',
      'Reproduire la hiérarchie visuelle, la navigation et les principaux blocs de contenu.',
      'Présenter les collections Femme, Homme et Essentiels et structurer le catalogue.',
      'Conserver la cohérence entre manifeste, produits, témoignage, newsletter et pied de page.',
      'Penser une adaptation responsive sans prétendre qu’elle a été vérifiée par le PDF.',
    ],
    concept: 'L’univers de la référence associe une présentation éditoriale à une logique de boutique : une bannière de marque introduit la page, les collections orientent la découverte, puis les produits soutiennent l’exploration. Le manifeste, le témoignage et la newsletter renforcent la continuité entre identité de marque et expérience d’achat.',
    role: 'Reproduction de l’interface e-commerce',
    responsibilities: [
      'Analyser la référence PDF et repérer ses éléments de navigation et de contenu.',
      'Travailler sur la reproduction d’une interface de boutique en ligne, selon le descriptif du projet.',
      'Organiser une présentation cohérente des collections et des zones éditoriales de la boutique.',
    ],
    process: [
      { title: 'Analyser les pages de référence', description: 'La page d’accueil et la page masculine permettent de comparer la navigation commune et les contenus propres à une collection.' },
      { title: 'Cartographier l’architecture', description: 'Repérer la barre de navigation, la bannière, les collections, le manifeste, les produits, le témoignage, la newsletter et le pied de page.' },
      { title: 'Reproduire les composants visuels', description: 'Reprendre les proportions, l’alignement, la typographie et les espaces afin que les blocs de marque et de catalogue forment un ensemble cohérent.' },
      { title: 'Adapter les écrans', description: 'Une intégration responsive doit réorganiser les collections et produits sur téléphone. Le PDF fourni montre une référence de bureau et ne permet pas, à lui seul, de vérifier un rendu mobile.' },
    ],
    tools: [
      { category: 'Analyse et maquettage', name: 'Figma', usage: 'Comparer la référence, organiser les écrans et préparer des composants ou wireframes de reproduction.' },
      { category: 'Structure web', name: 'HTML', usage: 'Construire une structure sémantique pour la navigation, les collections et les sections éditoriales.' },
      { category: 'Styles et responsive', name: 'CSS', usage: 'Reproduire la hiérarchie visuelle et adapter la grille des produits aux différentes largeurs.' },
      { category: 'Interactions', name: 'JavaScript et React', usage: 'Créer des composants réutilisables et des interactions d’interface si la reproduction est développée en web.' },
    ],
    deliverables: [
      'Travail de reproduction visuelle d’une interface e-commerce décrit dans le portfolio.',
      'Document original « Ina Store.pdf » intégré à la page du projet et consultable dans son intégralité.',
      'La référence comprend également une page dédiée à la ligne masculine.',
    ],
    outcome: 'Le projet met en valeur l’analyse d’une référence et la reproduction visuelle d’une boutique éditoriale. Le PDF documente l’apparence des pages, mais ne démontre ni panier connecté, ni commande, ni paiement; il reste une référence visuelle et non une preuve de la version reproduite.',
    skills: ['Analyse d’interface', 'Architecture de pages e-commerce', 'Reproduction visuelle', 'Cohérence graphique', 'Conception responsive'],
    scopeNote: 'Le PDF original « Ina Store.pdf » est intégré à cette page pour consultation. Il sert de référence visuelle et ne doit pas être confondu avec une capture du résultat final ou avec un site e-commerce opérationnel.',
  },
];
export function filterProjects(category: ProjectCategory) {
  return projects.filter((project) => category === 'Tous' || project.category === category);
}
export const cvUrl: string | null = '/CV%20-CODOU%20SARR.pdf';
export const cvFileName = 'CV -CODOU SARR.pdf';

const timelineEntries = [
  { kind: 'formation', title: 'Référent Digital', place: 'Orange Digital Center, Dakar', period: '2026' },
  { kind: 'formation', title: 'Baccalauréat L2, mention Assez bien', place: 'Lycée Coumba Ndoffène Diouf, Fatick, Sénégal', period: '2020' },
  { kind: 'formation', title: 'Licence en Sciences juridiques et politiques', place: 'Université Cheikh Anta Diop (UCAD), Dakar', period: '2021 – 2024' },
  { kind: 'experience', title: 'Gestionnaire d’hôtel-résidence', place: 'Hôtel-Résidence Le Ndiouwar, Fatick', period: '2023 – 2025' },
  { kind: 'experience', title: 'Hôtesse d’accueil', place: 'Restaurant Chez Tatie, Fatick', period: '2017 – 2019' },
] as const;
function getPeriodEndYear(period: string) {
  const years = period.match(/\d{4}/g);
  if (!years) throw new Error(`Aucune année trouvée dans la période « ${period} ».`);
  return Number(years[years.length - 1]);
}
export const timeline = [...timelineEntries].sort(
  (first, second) => getPeriodEndYear(second.period) - getPeriodEndYear(first.period),
);
export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Veuillez renseigner votre nom.').max(120),
  email: z.email('Veuillez renseigner une adresse e-mail valide.').max(320),
  subject: z.string().trim().min(1, 'Veuillez renseigner le sujet.').max(180),
  message: z.string().trim().min(1, 'Veuillez écrire votre message.').max(5000),
});
export type ContactValues = z.infer<typeof contactSchema>;
export function prepareContact(values: ContactValues) {
  const validation = contactSchema.safeParse(values);
  return { validation, sent: false as const };
}
