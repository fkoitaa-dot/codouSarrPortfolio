# REGLES_PROJET.md

## 1. Présentation du projet

**Nom du projet :** COCO – Portfolio professionnel de Codou Sarr

**Objectif :** Créer un portfolio professionnel moderne, élégant, responsive et administrable, présentant mon profil, mes compétences, mes expériences et mes réalisations.

Le portfolio doit comporter deux espaces :

- Une partie publique accessible à tous.
- Un espace d'administration privé et sécurisé, accessible depuis `/admin`.

Le contenu visible sur le site public doit pouvoir être modifié depuis l'espace Admin, sans avoir à modifier directement le code.

**Public cible :**
- Les recruteurs et entreprises.
- Les agences de communication et agences digitales.
- Les PME, entrepreneurs et marques.
- Les clients potentiels à la recherche de services digitaux.

**Positionnement professionnel :** Référente digitale polyvalente.

## 2. Outils et technologies obligatoires

Le projet utilise les technologies suivantes :

| Domaine | Technologie |
|---|---|
| Outil de Vibe Coding | Cursor |
| Framework | Next.js avec App Router |
| Langage | TypeScript |
| Mise en forme | Tailwind CSS |
| Composants | shadcn/ui |
| Base de données | Supabase PostgreSQL |
| Authentification | Supabase Auth |
| Stockage des fichiers | Supabase Storage |
| Versionnement | Git et GitHub |
| Hébergement | Vercel |

**Règle :** Respecter cette stack technique. Ne pas remplacer une technologie sans demander mon autorisation.

Cursor est l'unique outil de Vibe Coding choisi pour ce projet. Les autres outils d'intelligence artificielle peuvent servir à la réflexion et à la compréhension, mais le développement et les modifications du code doivent être pilotés dans Cursor.

## 3. Organisation du projet

Utiliser une structure claire, organisée et facile à maintenir.

Structure indicative :

- `app/` : pages publiques et routes de l'application.
- `app/admin/` : pages de l'espace d'administration.
- `components/` : composants réutilisables.
- `lib/` : configurations et fonctions utilitaires.
- `lib/supabase/` : connexion et configuration Supabase.
- `public/` : ressources publiques et images.
- `types/` : types TypeScript.
- `REGLES_DESIGN.md` : règles de design.
- `REGLES_PROJET.md` : règles techniques et de fonctionnement.
- `README.md` : documentation du projet.

Cette structure peut être adaptée si une amélioration technique est nécessaire, mais toute modification importante doit m'être expliquée avant application.

## 4. Règles de développement

- Utiliser TypeScript et éviter autant que possible le type `any`.
- Produire un code clair, propre, structuré et réutilisable.
- Éviter les répétitions inutiles.
- Utiliser des composants réutilisables.
- Vérifier la compatibilité mobile, tablette et ordinateur.
- Respecter systématiquement le fichier `REGLES_DESIGN.md`.
- Ne pas ajouter de bibliothèques inutiles.
- Ne pas créer de fonctionnalités non demandées.
- Ne pas supprimer une fonctionnalité existante sans mon autorisation.
- Vérifier le fonctionnement du projet après chaque modification importante.

## 5. Règles de gestion du contenu

Tout le contenu public doit être administrable depuis l'espace privé.

Les éléments à gérer comprennent :

- Profil et section Hero : nom, titre professionnel, accroche, photo et boutons.
- À propos : présentation, parcours et centres d'intérêt.
- Compétences : catégories, descriptions et niveaux.
- Projets : titre, descriptions, images, technologies, liens, statut publié ou masqué et ordre d'affichage.
- Expériences et formations : intitulés, organisations, dates et descriptions.
- Contact : formulaire, adresse e-mail et numéro WhatsApp.
- Réseaux sociaux : liens et ordre d'affichage.
- CV : ajout et remplacement du fichier PDF.
- Apparence : couleurs et polices autorisées.
- SEO : titre du site, description et image de partage.
- Messages : consultation et gestion des messages reçus.

**Règle fondamentale :** Modifier un contenu depuis l'Admin doit automatiquement mettre à jour le contenu correspondant sur le site public.

## 6. Sécurité

La sécurité de l'espace Admin est obligatoire.

- Utiliser Supabase Auth pour l'authentification.
- Prévoir un seul compte administrateur.
- Protéger toutes les routes privées de l'espace `/admin`.
- Rediriger les visiteurs non connectés vers la page de connexion.
- Utiliser les règles de sécurité RLS de Supabase.
- Autoriser uniquement l'administrateur connecté à créer, modifier et supprimer du contenu.
- Autoriser le public à consulter uniquement les contenus publiés.
- Demander une confirmation avant toute suppression.
- Valider les données côté formulaire et côté serveur.
- Limiter les fichiers envoyés aux formats autorisés, notamment JPG, PNG et WebP pour les images.
- Limiter le poids des fichiers envoyés.
- Protéger le formulaire de contact contre le spam.
- Ne jamais exposer d'informations techniques sensibles dans les messages d'erreur.

**Protection des secrets :**

- Ne jamais intégrer de clés secrètes directement dans le code.
- Utiliser des variables d'environnement.
- Ne jamais envoyer de clés privées sur GitHub.
- Ne jamais afficher les identifiants ou mots de passe dans les pages publiques.

## 7. Méthode de travail avec Cursor

Le développement doit se faire progressivement.

Avant chaque nouvelle tâche :

1. Lire `REGLES_PROJET.md`.
2. Lire `REGLES_DESIGN.md`.
3. Comprendre l'état actuel du projet.
4. Identifier précisément la tâche à réaliser.

**Règles obligatoires :**

- Un prompt correspond à une seule tâche principale.
- Ne pas construire plusieurs grandes fonctionnalités dans un seul prompt.
- Ne pas modifier plusieurs parties du projet sans nécessité.
- Demander un diagnostic avant de corriger une erreur complexe.
- Expliquer les modifications effectuées en français simple.
- Indiquer les fichiers créés ou modifiés.
- Expliquer comment vérifier le résultat.
- Attendre la validation de la tâche avant de passer à la suivante.

Après chaque étape validée, effectuer un commit Git avec un message clair.

## 8. Règles de collaboration avec l'utilisatrice

L'utilisatrice est débutante en développement informatique.

Cursor doit donc :

- Expliquer les manipulations avec des mots simples.
- Éviter le jargon technique non expliqué.
- Ne pas supposer que l'utilisatrice sait programmer.
- Donner des instructions précises et progressives.
- Expliquer où effectuer chaque manipulation.
- Ne pas demander de modifier manuellement du code sans expliquer la procédure.
- Signaler clairement les actions nécessitant une intervention de l'utilisatrice.
- Ne jamais prétendre qu'une fonctionnalité fonctionne sans l'avoir vérifiée.

Lorsque plusieurs solutions sont possibles, proposer d'abord la solution la plus simple, fiable et compatible avec la stack imposée.

## 9. Tests et qualité

Chaque fonctionnalité doit être testée avant validation.

Vérifications obligatoires :

- Affichage correct sur ordinateur, tablette et téléphone.
- Navigation fonctionnelle.
- Formulaires opérationnels.
- Images correctement affichées.
- Connexion et déconnexion de l'administrateur.
- Protection des pages privées.
- Mise à jour des contenus depuis l'Admin.
- Absence de clés secrètes exposées.
- Gestion correcte des erreurs.
- Vérification de l'accessibilité et des performances avec Lighthouse.

Objectif Lighthouse : viser au moins 90 en accessibilité et en bonnes pratiques.

## 10. Interdictions

Cursor ne doit jamais :

- Ignorer les règles de `REGLES_DESIGN.md`.
- Modifier les couleurs ou les polices sans autorisation.
- Supprimer des fichiers ou fonctionnalités sans explication et autorisation.
- Inventer des expériences professionnelles, des diplômes ou des projets.
- Publier des informations personnelles non validées.
- Exposer des mots de passe ou des clés secrètes.
- Créer une administration accessible sans authentification.
- Effectuer plusieurs grandes tâches sans validation intermédiaire.
- Remplacer la stack technique sans autorisation.

## 11. Déploiement et documentation

Le projet final doit être :

- Versionné sur GitHub avec un historique de commits clair.
- Déployé sur Vercel.
- Connecté à Supabase.
- Accessible depuis une URL publique.
- Accompagné d'un fichier `README.md` expliquant le projet, son installation et son utilisation.

Les variables d'environnement doivent être configurées correctement dans Vercel.

## 12. Principe final

La priorité est de construire un portfolio professionnel, fonctionnel, sécurisé, facile à administrer et fidèle aux règles de design définies.

**Aucune étape importante ne doit être considérée comme terminée sans vérification et validation.**

Cursor doit agir comme un assistant de développement : proposer, expliquer, réaliser progressivement et vérifier, sans prendre de décisions importantes à la place de l'utilisatrice.