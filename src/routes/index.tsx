import { createFileRoute, Link } from '@tanstack/react-router';
import { useState } from 'react';
import { ArrowDown, ArrowUpRight, UserRound, Sparkles, Megaphone, Palette, Clapperboard, PanelsTopLeft, MousePointer2, Workflow, Code2, BriefcaseBusiness, GraduationCap, Mail, MessageCircle, Info } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PortfolioLayout, CvButton, SocialLinks } from '@/components/portfolio/layout';
import { ProjectCard } from '@/components/portfolio/project-card';
import { ContactForm } from '@/components/portfolio/contact-form';
import { skills, timeline, portraitUrl, filterProjects, projectFilters, type ProjectCategory } from '@/lib/portfolio';

export const Route = createFileRoute('/')({
  head: () => ({ meta: [
    { title: 'COCO — Codou Sarr, Référente digitale polyvalente' },
    { name: 'description', content: 'Découvrez COCO, le portfolio de Codou Sarr : communication digitale, design graphique, audiovisuel, UI/UX et innovation numérique.' },
    { property: 'og:title', content: 'COCO — Codou Sarr, Référente digitale polyvalente' },
    { property: 'og:description', content: 'Communication digitale, design, audiovisuel et innovation numérique. Découvrez mes domaines de compétences et parlons de votre projet.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});

const skillIcons = { communication: Megaphone, design: Palette, video: Clapperboard, ui: PanelsTopLeft, ux: MousePointer2, project: Workflow, code: Code2 };
function Portrait({ about = false }: { about?: boolean }) {
  return <div className={`portrait-placeholder portrait-photo ${about ? 'about-photo' : ''}`}><img src={portraitUrl} alt="Portrait professionnel de Codou Sarr, souriante, bras croisés" width="1536" height="1920" {...(about ? { loading: 'lazy' as const } : { fetchPriority: 'high' as const })} /></div>;
}
function Index() {
  const [filter, setFilter] = useState<ProjectCategory>('Tous');
  return <PortfolioLayout><main id="main">
    <section id="accueil" className="hero"><div className="container-coco"><div className="hero-grid"><div>
      <p className="eyebrow portfolio-eyebrow">1 - PORTFOLIO</p><h1>Codou Sarr<span className="text-primary">.</span></h1><p className="hero-title">Référente digitale<br />polyvalente</p>
      <p className="hero-copy">À la croisée de la communication, du design et de l’innovation numérique, je donne du sens aux idées et de la vie aux projets.</p>
      <div className="hero-actions"><Button asChild><Link to="/" hash="projets">Découvrir mes projets <ArrowUpRight /></Link></Button><Button asChild variant="outline"><Link to="/" hash="contact">Me contacter <ArrowUpRight /></Link></Button></div>
      <div className="hero-signature"><span className="signature-line" />Un esprit créatif. Plusieurs horizons digitaux.</div>
    </div><div><Portrait /><div className="portrait-caption"><span>Codou Sarr</span><span>Créativité & polyvalence</span></div></div></div>
    <div className="hero-bottom"><p>Communication digitale · Design · Audiovisuel · Innovation numérique</p><Link to="/" hash="a-propos" className="scroll-link">Faisons connaissance <ArrowDown className="size-4" /></Link></div></div></section>
    <div className="expertise-strip"><div className="container-coco expertise-items">{['Communication digitale', 'Design graphique', 'Audiovisuel', 'UI / UX Design', 'Innovation numérique'].map(label => <span key={label}><Sparkles strokeWidth={1.5} />{label}</span>)}</div></div>
    <section id="a-propos" className="section section-white"><div className="container-coco about-grid"><Portrait about /><div className="about-copy"><p className="eyebrow">01 — À propos</p><h2>Une vision créative.<br /><em>Une approche polyvalente.</em></h2><p>Aspirante référente digitale en formation à l’Orange Digital Center, je développe mes compétences en communication digitale, design graphique, audiovisuel et gestion de projets numériques.</p><p>Créative, polyvalente et organisée, je souhaite contribuer à des projets innovants et accompagner les organisations dans leur transformation digitale.</p><div className="about-facts"><div><span className="fact-label">Mon profil</span><span className="fact-value">Référente digitale polyvalente</span></div><div><span className="fact-label">Formation</span><span className="fact-value">Orange Digital Center, Dakar (2026)</span></div></div><div className="mt-8"><CvButton /></div></div></div></section>
    <section id="competences" className="section"><div className="container-coco"><div className="section-head"><p className="eyebrow">02 — Compétences</p><h2>Plusieurs expertises.<br /><em>Une même envie de créer.</em></h2><p className="section-intro">Sept domaines complémentaires pour imaginer, concevoir et donner forme aux projets digitaux.</p></div><div className="skills-grid">{skills.map(skill => { const Icon = skillIcons[skill.icon]; return <article className="skill" key={skill.title}><div className="skill-icon"><Icon strokeWidth={1.5} className="size-6" /></div><div><h3>{skill.title}</h3><p>{skill.description}</p></div></article>; })}</div></div></section>
    <section id="projets" className="section section-white"><div className="container-coco"><div className="section-head-row"><div><p className="eyebrow">03 — Projets & réalisations</p><h2>Des idées qui<br /><em>prennent forme.</em></h2><p className="section-intro">Projets réalisés à la Sonatel Academy – Orange Digital Center en 2026.</p></div><p className="draft-note"><Info className="size-4 shrink-0" />Visuels des projets.</p></div><div className="filter-row" role="group" aria-label="Filtrer les projets">{projectFilters.map(category => <Button key={category} variant={filter === category ? 'default' : 'ghost'} className="filter-button" onClick={() => setFilter(category)} aria-pressed={filter === category}>{category}</Button>)}</div><div className="projects-grid">{filterProjects(filter).map(project => <ProjectCard project={project} key={project.slug} />)}</div></div></section>
    <section id="parcours" className="section"><div className="container-coco"><div className="section-head"><p className="eyebrow">04 — Parcours</p><h2>Un parcours en mouvement.<br /><em>Une curiosité constante.</em></h2><p className="section-intro">Les étapes qui construisent mon regard et ma pratique du digital.</p></div><div className="timeline">{timeline.map(item => { const Icon = item.kind === 'formation' ? GraduationCap : BriefcaseBusiness; return <article key={item.title} className="timeline-item"><div className="timeline-icon"><Icon className="size-5" strokeWidth={1.5} /></div><div className="timeline-content"><span className="fact-label">{item.period} · {item.kind === 'formation' ? 'Formation' : 'Expérience'}</span><h3>{item.title}</h3><p>{item.place}</p></div></article>; })}</div></div></section>
    <section id="contact" className="section section-white"><div className="container-coco contact-grid"><div><p className="eyebrow">05 — Contact</p><h2>Une idée ? Une opportunité ?<br /><em>Parlons-en.</em></h2><p className="section-intro">Un projet créatif, une collaboration ou une rencontre professionnelle : je serai ravie d’échanger avec vous.</p><div className="contact-details"><div className="contact-detail"><Mail strokeWidth={1.5} /><div><strong>E-mail professionnel</strong><a href="mailto:Scodou840@gmail.com">Scodou840@gmail.com</a></div></div><div className="contact-detail"><MessageCircle strokeWidth={1.5} /><div><strong>WhatsApp</strong><a href="https://wa.me/221777582846" target="_blank" rel="noopener noreferrer">77 758 28 46</a></div></div></div><div className="social-row"><SocialLinks /></div></div><ContactForm /></div></section>
  </main></PortfolioLayout>;
}
