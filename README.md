# COCO — Portfolio de Codou Sarr

Site public en français pour une référente digitale polyvalente. La réalisation dans Lovable avec React et TanStack Start, plutôt que Next.js dans Cursor, a été autorisée par Codou Sarr. Les documents officiels restent dans `REGLES_DESIGN.md` et `REGLES_PROJET.md`.

## Contenu du portfolio

- Accueil avec sections profil, compétences, projets filtrables, parcours et contact.
- Six projets avec leurs contenus, images et galeries conservés dans le contenu source.
- Pages de détail partageables sous `/projets/[slug]`.
- Navigation responsive, préférences français/anglais, pied de page et métadonnées.
- Formulaire de contact avec validation ; l’envoi des messages n’est pas connecté.

## Contenus existants

Les six projets détaillés et leurs références d’images sont conservés dans `src/lib/portfolio.ts` et `app/admin/projects/import-plan.ts`. Ils ne sont pas copiés automatiquement vers Supabase. L’administration n’importe aucun contenu sans une confirmation manuelle.

## Administration et synchronisation Supabase

Sur la branche `migration-nextjs`, les pages publiques et l’espace `/admin` sont fournis par l’application Next.js du dossier `app/`. Les projets publiés, le profil public, les compétences et le parcours sont lus depuis Supabase. Les écritures passent par des actions serveur et le contrôle administrateur/RLS existant ; aucune clé `service_role` n’est utilisée dans le navigateur.

Les migrations additives du profil, des certifications et de la bibliothèque privée de ressources ont été appliquées au projet Supabase `dxlgdzenwumoukgizbda`. Aucun projet n’a été importé : les six projets source restent conservés dans `src/lib/portfolio.ts` et `app/admin/projects/import-plan.ts`, et doivent déjà exister dans Supabase pour apparaître sur le site public. Les brouillons restent masqués.

Le formulaire de contact affiche son état de validation, mais n’envoie pas encore les messages. Les déploiements/publications automatiques ne sont pas configurés.

### Médias privés — préparation TEST

La migration `supabase/migrations/20261202130000_complete_test_portfolio_schema_and_private_media.sql` prépare les colonnes manquantes, `site_settings` et les buckets nécessaires pour un nouveau projet Supabase TEST. Elle n’a pas été exécutée et ne doit pas être appliquée à la production. Pour TEST, appliquer d’abord les cinq migrations antérieures, puis cette migration complémentaire.

Les nouveaux fichiers de projet utilisent un bucket privé et sont diffusés par une route qui vérifie la publication à chaque requête. Les anciennes images locales de projets restent dans `public/images/`, mais Next.js intercepte leurs requêtes et vérifie leur association et leur statut avant de les servir; l’aperçu d’un brouillon reste réservé à l’administrateur. La photo de profil `/images/photoprofile.png` demeure publique. Les anciennes URLs directes du bucket Supabase public sont masquées derrière une route contrôlée dans le site, mais leurs URLs d’origine resteront accessibles jusqu’à la migration des fichiers et au changement de visibilité du bucket. Le transfert doit conserver les originaux, vérifier chaque copie avant de mettre à jour les références, et traiter séparément la photo de profil. Le CV utilise un bucket privé et une URL signée temporaire. Le fichier CV historique reste dans le dépôt, mais son URL statique est bloquée par le proxy Next.js.

## Technologie et organisation

La branche `migration-nextjs` contient l’application Next.js 16 dans `app/`, utilisée pour les pages publiques et l’administration Supabase. Lancez-la sur `http://localhost:8081` avec `npm run dev` (ou `npm run dev:next`) et vérifiez sa production avec `npm run build:next`.

### Configuration Vercel requise

Pour déployer la version active du portfolio, le projet Vercel doit utiliser le preset **Next.js**, le dossier racine du dépôt comme **Root Directory**, et la branche `migration-nextjs` comme branche de production. Remplacer la commande de build automatique par `npm run build:next` et laisser **Output Directory** sur sa valeur par défaut Next.js. Ne pas utiliser `npm run build` : cette commande lance encore Vite. Aucun paramètre Vercel n’a été modifié dans le cadre de ce travail.

Le dossier `src/` conserve également l’application Vite/TanStack Start d’origine. Elle reste accessible avec `npm run dev:vite` et `npm run build`.

- `src/routes/index.tsx` : page publique avec sections.
- `src/routes/projets/$slug.tsx` : détails des projets.
- `src/components/portfolio/` : navigation, boutons CV, cartes et formulaire.
- `src/lib/portfolio.ts` : contenus typés et règles de validation, séparés de leur affichage pour faciliter une future gestion de contenu.
- `src/styles.css` : palette officielle exprimée en OKLCH, polices, grille et états visuels.
- `src/assets/` : références des visuels hébergés.
- `src/test/` : tests des domaines, contenus provisoires, CV absent et absence d’envoi.

## Développement local

```sh
bun install
bun run dev
bun run test
```

## Vérification

Cliquer sur les liens de navigation, filtrer les projets, ouvrir chaque détail et revenir au contact. Un formulaire vide affiche quatre erreurs ; un formulaire correctement rempli indique que la saisie est valide, mais non envoyée. Vérifications effectuées sur ordinateur (1440 px), tablette (768 px) et téléphone (390 px), sans débordement horizontal ni erreur JavaScript observée. Sept tests automatisés passent. Un audit Lighthouse complet n’a pas encore été effectué ; aucun score n’est revendiqué.
