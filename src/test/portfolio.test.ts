import { describe, expect, it } from 'vitest';
import { skills, projects, filterProjects, timeline, cvUrl, cvFileName, logoUrl, portraitUrl, prepareContact } from '@/lib/portfolio';

describe('Portfolio content rules', () => {
  it('orders every journey entry by its most recent end year', () => {
    expect(timeline.map(item => item.title)).toEqual([
      'Référent Digital',
      'Gestionnaire d’hôtel-résidence',
      'Licence en Sciences juridiques et politiques',
      'Baccalauréat L2, mention Assez bien',
      'Hôtesse d’accueil',
    ]);
  });
  it('includes exactly the seven requested skill domains', () => {
    expect(skills.map(skill => skill.title)).toEqual(['Communication digitale', 'Design graphique', 'Audiovisuel', 'UI Design', 'UX Design', 'Gestion de projets digitaux', 'Vibe Coding, Low-Code et No-Code']);
  });
  it('lists the six projects in the requested order', () => {
    expect(projects.map(p => p.title)).toEqual([
      'JANT JOJ, application touristique, culturelle et solidaire',
      'KAKATAR, agence de communication',
      'Projet audiovisuel, réalisation d’un clip',
      'Création du logo JOJ Dakar 2026',
      'TOKTOK, plateforme de livraison et de restauration',
      "Reproduction de l'interface e-commerce INA STORE",
    ]);
    expect(projects.every(project => project.provisional === false)).toBe(true);
  });
  it('presents JANT JOJ as a four-part concept without claiming operational features', () => {
    const project = projects.find(item => item.slug === 'welcome-joj-dakar-2026');
    expect(project?.title).toBe('JANT JOJ, application touristique, culturelle et solidaire');
    expect(project?.process.map(step => step.title)).toEqual([
      'Choisir un besoin et s’orienter',
      'Mobilité et itinéraires',
      'Artisans, artistes et entrepreneurs locaux',
      'Patrimoine historique et culturel',
      'Entraide et solidarité',
      'Organiser l’expérience UX/UI',
    ]);
    expect(project?.scopeNote).toContain('ne permet pas de confirmer une application opérationnelle');
    expect(project && JSON.stringify({ ...project, slug: '' })).not.toMatch(/welcome/i);
  });
  it('provides complete and project-specific case study content', () => {
    expect(projects.every(project =>
      project.projectType &&
      project.presentation &&
      project.problem &&
      project.audience &&
      project.objectives.length > 0 &&
      project.concept &&
      project.responsibilities.length > 0 &&
      project.process.length > 0 &&
      project.tools.length > 0 &&
      project.tools.every(tool => tool.category && tool.name && tool.usage) &&
      project.deliverables.length > 0 &&
      project.outcome &&
      project.skills.length > 0 &&
      project.scopeNote
    )).toBe(true);
    expect(projects.find(project => project.slug === 'ina-store')?.imageLabel).toBe('Référence PDF');
    expect(projects.find(project => project.slug === 'ina-store')?.outcome).toContain('ne démontre ni panier connecté');
  });
  it('uses the available profile photo and logo', () => {
    expect(portraitUrl).toBe('/images/photoprofile.png');
    expect(logoUrl).toBe('/images/favicon.png');
  });
  it('links the available CV PDF for consultation and download', () => {
    expect(cvUrl).toBe('/CV%20-CODOU%20SARR.pdf');
    expect(cvFileName).toBe('CV -CODOU SARR.pdf');
  });
  it('uses the supplied image for each corresponding project', () => {
    expect(projects.map(project => project.image)).toEqual([
      '/images/Logojantjoj.jpeg',
      '/images/kakatar.jpeg',
      '/images/AFFICHELEGET.png',
      '/images/WhatsApp Image 2026-07-05 at 18.30.08.jpeg',
      '/images/LOGO TOK TOK.jpg',
      '/images/ina-store-preview.png',
    ]);
  });
  it('keeps the supplementary project galleries separate and complete', () => {
    const assetPaths = (slug: string) => {
      const project = projects.find(item => item.slug === slug);
      if (!project) throw new Error(`Missing project: ${slug}`);
      return project.gallery?.map(item => item.src) ?? [project.image];
    };

    const jantAssets = assetPaths('welcome-joj-dakar-2026');
    expect(jantAssets).toEqual([
      '/images/Logojantjoj.jpeg',
      '/images/WhatsApp Image 2026-04-28 at 09.26.59.jpeg',
      '/images/WhatsApp Image 2026-04-28 at 09.26.59 (1).jpeg',
      '/images/WhatsApp Image 2026-05-02 at 18.49.48.jpeg',
      '/images/WhatsApp Image 2026-05-02 at 18.49.49.jpeg',
    ]);
    expect(new Set(jantAssets).size).toBe(5);

    const jojAssets = assetPaths('logo-joj-dakar-2026');
    expect(jojAssets).toEqual([
      '/images/AFFICHE A3.png',
      '/images/PINS.jpg',
      '/images/SAC DE SPORT.jpg',
      "/images/TICKET D'ACCES.jpg",
      '/images/WhatsApp Image 2026-07-05 at 18.30.08.jpeg',
    ]);
    expect(new Set(jojAssets).size).toBe(5);

    const kakatarAssets = assetPaths('kakatar');
    expect(kakatarAssets).toEqual([
      '/images/kakatar.jpeg',
      '/images/affiche ultiime.jpg.jpeg',
      '/images/CARROUSSEL 1.png',
    ]);
    expect(new Set(kakatarAssets).size).toBe(3);
    expect(assetPaths('projet-audiovisuel-clip')).toEqual(['/images/AFFICHELEGET.png']);
  });
  it('validates contact messages before submission', () => {
    const result = prepareContact({ name: 'Test', email: 'test@example.com', subject: 'Collaboration', message: 'Bonjour' });
    expect(result.validation.success).toBe(true);
  });
  it('requires all four contact fields', () => {
    const result = prepareContact({ name: '', email: 'invalide', subject: '', message: '' });
    expect(result.validation.success).toBe(false);
    if (!result.validation.success) expect(result.validation.error.issues.map(issue => issue.path[0])).toEqual(['name', 'email', 'subject', 'message']);
  });
  it('filters projects by the selected domain', () => {
    expect(filterProjects('UI / UX Design').map(project => project.slug)).toEqual(['welcome-joj-dakar-2026']);
    expect(filterProjects('Tous')).toHaveLength(6);
    expect(filterProjects('UI/UX Design / Vibe Coding').map(project => project.slug)).toEqual(['toktok-livraison-restauration']);
    expect(filterProjects("UI/UX Design / Reproduction d'interface web").map(project => project.slug)).toEqual(['ina-store']);
  });
});