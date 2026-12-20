# Ndako — Location de logements à Brazzaville

> **Version de démonstration** — annonces, prix, quartiers, comptes, visites et statistiques sont **fictifs**.
> L’authentification est **simulée dans le navigateur** (localStorage) et n’offre **aucune sécurité réelle**.
> Aucun paiement et aucun appel à un service externe réel ne sont effectués : le formulaire de contact est lui aussi simulé.

**Ndako** (« maison » en lingala) est une plateforme premium de location immobilière à Brazzaville (République du Congo).
Elle réunit un catalogue public de logements vérifiés, trois espaces connectés (locataire, agent, administrateur) et une architecture prête à être branchée sur une future API REST Laravel + MySQL.

---

## Sommaire

- [Aperçu fonctionnel](#aperçu-fonctionnel)
- [Stack technique](#stack-technique)
- [Démarrage rapide](#démarrage-rapide)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Parcours et règles métier](#parcours-et-règles-métier)
- [Architecture du projet](#architecture-du-projet)
- [Données de démonstration](#données-de-démonstration)
- [Mode démo et API-ready](#mode-démo-et-api-ready)
- [Réinitialisation de la démo](#réinitialisation-de-la-démo)
- [Charte graphique](#charte-graphique)
- [Crédits photographiques](#crédits-photographiques)

---

## Aperçu fonctionnel

### Site public

| Page | Route | Contenu |
| --- | --- | --- |
| Accueil | `/` | Hero avec photographie d’architecture, titre « Trouvez votre prochain chez-vous à Brazzaville. », recherche avancée, dernières annonces, types de biens, quartiers populaires, fonctionnement, avantages, appel à l’action |
| Catalogue | `/properties` | Recherche plein texte, filtres (type, quartier, budget, chambres, commodités), tri, pagination, filtres synchronisés avec l’URL, filtres mobiles en modale |
| Fiche logement | `/properties/:id` | Galerie avec visionneuse plein écran, caractéristiques, commodités, quartier, agent en charge, demande de visite, favoris, logements similaires |
| Quartiers | `/neighborhoods` | Dix quartiers de Brazzaville, recherche, quartiers populaires, statistiques calculées |
| À propos | `/about` | Mission, valeurs, règles de gouvernance, transparence sur la démo, crédits photo (`/about#credits`) |
| Contact | `/contact` | Formulaire simulé (React Hook Form + Zod), coordonnées issues des paramètres, FAQ |
| Politique de confidentialité | `/privacy` | Données fictives traitées, confidentialité des propriétaires, stockage local, accès par rôle, durées, droits, limites de la démo |
| Politique de cookies | `/cookies` | Absence de cookies publicitaires ou analytiques, détail des deux traceurs locaux fonctionnels (`ndako:auth.session`, `ndako:demo.database.v1`), services externes, suppression |

### Authentification (simulation)

- `/login` : connexion classique + **connexion rapide** vers les trois rôles, liste complète des comptes de démonstration pour pré-remplissage.
- `/register` : création d’un compte **locataire** uniquement (les comptes agents sont créés par un administrateur).
- `/forgot-password` : parcours simulé, aucun e-mail n’est envoyé.

### Espace locataire (`/account/*`)

- **Vue d’ensemble** : indicateurs (favoris, visites à venir, visites effectuées), prochaine visite, favoris récents, suggestions.
- **Mes favoris** : logements disponibles et logements devenus indisponibles (loués, retirés), retrait d’un favori.
- **Mes visites** : onglets (toutes, à venir, effectuées, annulées), annulation d’une demande active.
- **Mon profil** : modification des coordonnées, changement de mot de passe.

### Espace agent (`/agent/*`)

- **Vue d’ensemble** : annonces publiées, en attente, visites à confirmer, alertes (annonces rejetées à corriger), dernières annonces, visites à venir, activité récente.
- **Mes annonces** : onglets par statut, recherche, gestion du statut (soumission, indisponibilité, loué, archivé, remise en ligne) et accès à la modification.
- **Nouvelle annonce** : formulaire complet en 4 sections (informations générales, caractéristiques, photos, coordonnées privées du propriétaire), enregistrement en brouillon ou soumission immédiate.
- **Modifier une annonce** : contrôle de propriété, bandeau de rejet motivé, correction puis re-soumission.
- **Demandes de visite** : confirmation, report avec nouveau créneau, annulation, clôture d’une visite effectuée.

### Espace administrateur (`/admin/*`)

- **Vue d’ensemble** : indicateurs clés, file de validation prioritaire, répartition des annonces (graphique en anneau), tendance mensuelle (graphique à barres), activité récente.
- **Annonces** : onglets par statut, filtres (vérification, quartier, agent, recherche), examen détaillé avec approbation ou rejet motivé (motif d’au moins 10 caractères), gestion de la disponibilité.
- **Utilisateurs & agents** : listes séparées, recherche, suspension / réactivation avec confirmation, création d’un compte agent.
- **Quartiers** : ajout, modification, suppression (bloquée si des annonces y sont rattachées), mise en avant « populaire ».
- **Journal d’activité** : filtres par entité et par rôle, recherche, pagination progressive.
- **Paramètres** : identité et coordonnées de la plateforme, règles de gouvernance en lecture seule, réinitialisation des données de démonstration.

---

## Stack technique

| Outil | Version | Usage |
| --- | --- | --- |
| React | 19 | Interface |
| TypeScript | 5.9 (strict) | Typage |
| Vite | 8 | Serveur de développement et build |
| Tailwind CSS | 4 (configuration CSS-first) | Design system |
| React Router | 7 | Routage multipage et protection par rôle |
| TanStack Query | 5 | Cache, requêtes et mutations |
| React Hook Form + Zod 4 | — | Formulaires et validation |
| Lucide React | — | Icônes |
| Fontsource Variable | — | Polices Fraunces (titres) et Plus Jakarta Sans (texte) |

---

## Démarrage rapide

Prérequis : **Node.js 20+** (ou 22+) et npm.

```bash
cd ndako
npm install
npm run dev      # http://localhost:5173
```

Autres commandes :

```bash
npm run typecheck   # vérification TypeScript stricte
npm run build       # typecheck + build de production dans dist/
npm run preview     # prévisualisation du build
```

Copiez `.env.example` vers `.env` si vous souhaitez modifier la configuration (facultatif : par défaut, le mode démo est actif).

---

## Déploiement sur Netlify (recommandé)

Le projet est prêt pour **Netlify** (`netlify.toml` + `public/_redirects` fournis) : build statique Vite, repli SPA sur `index.html` pour que les liens directs (`/properties/prop_001`, `/privacy`, `/admin`…) fonctionnent aussi au rechargement.

### Option A — Dépôt Git (recommandé pour les modifications futures)

1. Pousser le dossier `ndako/` sur GitHub, GitLab ou Bitbucket.
2. Sur [app.netlify.com](https://app.netlify.com) : **Add new site → Import an existing project**, choisir le dépôt.
3. Netlify détecte Vite et lit `netlify.toml` : commande `npm run build`, dossier publié `dist`, Node 22. Valider **Deploy site**.
4. Ensuite, chaque `git push` redéploie automatiquement ; une branche ou une pull request génère une URL de prévisualisation.

### Option B — Sans Git (premier déploiement rapide)

1. `npm run build` en local.
2. Sur Netlify : **Deploy manually → Deploy site**, puis glisser-déposer le dossier `dist/` (il contient `_redirects`, donc les routes directes fonctionnent aussi).

### Variables d’environnement

Dans **Site configuration → Environment variables** (si vous branchez la future API Laravel) :

| Variable | Valeur |
| --- | --- |
| `VITE_USE_MOCK_API` | `false` |
| `VITE_API_URL` | URL publique de l’API Laravel (ex. `https://api.ndako.cg/api`) |

> Les variables `VITE_*` sont lues **au moment du build** : après toute modification, relancer un déploiement (**Deploys → Trigger deploy → Clear cache and deploy site**).
>
> Netlify n’héberge que le frontend statique. Une future API Laravel + MySQL devra être déployée séparément (VPS, Railway, Render…) ; le domaine `ndako.cg` restera pointer vers Netlify, et `VITE_API_URL` pointera vers l’API.

---

## Comptes de démonstration

**Mot de passe unique pour tous les comptes : `demo1234`**

| Rôle | Nom | E-mail | Accès |
| --- | --- | --- | --- |
| Locataire | Grâce Loubaki | `grace.loubaki@ndako.demo` | `/account` |
| Agent | Yannick Ondongo — Ndako Partenaires | `yannick.ondongo@ndako.demo` | `/agent` |
| Administrateur | Nadia Kanza | `admin@ndako.demo` | `/admin` |
| Agent | Sarah Bemba — Bacongo Conseil | `sarah.bemba@ndako.demo` | `/agent` |
| Agent | Prince Malonga — Talangaï Habitat | `prince.malonga@ndako.demo` | `/agent` |
| Locataire | Junior Okemba | `junior.okemba@ndako.demo` | `/account` |
| Locataire | Merveille Nkodia | `merveille.nkodia@ndako.demo` | `/account` |
| Locataire | Chris Bantsimba | `chris.bantsimba@ndako.demo` | `/account` |
| Locataire | Divine Tchicaya | `divine.tchicaya@ndako.demo` | `/account` |

> La page `/login` propose une **connexion rapide** pour les trois rôles principaux et permet d’afficher tous les comptes pour pré-remplir le formulaire.

---

## Parcours et règles métier

1. **Validation administrative obligatoire** : une annonce créée par un agent est un brouillon privé (`draft` / `unverified`). Une fois soumise (`pending` / `pending`), elle doit être **approuvée par un administrateur** pour devenir `available` / `approved` et rejoindre le catalogue public. Un rejet la repasse en `draft` / `rejected` avec un motif affiché à l’agent.
2. **Séparation des rôles** : un agent ne peut pas valider ses propres annonces ; seul un administrateur approuve ou rejette (règle vérifiée dans la couche service : « Un agent ne peut pas valider ses propres annonces. »).
3. **Visibilité publique** : seules les annonces `availability_status === 'available'` **et** `verification_status === 'approved'` sont visibles publiquement. Les logements `rented`, `unavailable`, `archived`, les brouillons, rejets et annonces en attente sont exclus du catalogue, de la recherche, des quartiers publics et des fiches.
4. **Confidentialité du propriétaire** : les données `owner` (nom, téléphone) ne quittent jamais la couche privée. La projection publique (`toPublicProperty`) retire `owner`, `rejection_reason` et `verified_by`.
5. **Visites et favoris** : les visiteurs consultent librement le catalogue, mais une demande de visite ou l’ajout d’un favori nécessite un compte **locataire** connecté. Un visiteur est redirigé vers `/login` puis ramené à sa page.
6. **Cycle de vie d’une visite** : `pending` → `confirmed` (agent) ou `rescheduled` (agent) ; `completed` possible uniquement depuis `confirmed` ; `cancelled` possible par le locataire ou l’agent tant que la visite est active. L’administrateur peut réaffecter une visite à un autre agent.
7. **Traçabilité** : toute décision importante (création/soumission/validation/rejet d'annonce, changement de disponibilité, cycle de visite, suspension/réactivation de compte, création d'agent, gestion des quartiers, paramètres, profil) alimente le **journal d'activité** avec auteur, rôle, entité, date et description.
8. **Confidentialité et cookies** : deux documents publics accessibles depuis le pied de page et les pages d'authentification. `/privacy` détaille les données fictives, leur stockage local, les accès par rôle et les droits ; `/cookies` précise qu'aucun cookie HTTP, publicitaire ou analytique n'est utilisé, et documente les deux clés fonctionnelles `ndako:auth.session` et `ndako:demo.database.v1` ainsi que leur suppression. Aucun bandeau de consentement n'est requis, faute de traceur non essentiel.

---

## Architecture du projet

```text
ndako/
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ assets/
│  ├─ components/
│  │  ├─ agent/          # Formulaire d'annonce (PropertyForm)
│  │  ├─ common/         # Boutons, champs, modales, toasts, états vides/erreurs, pagination, coquille des pages légales…
│  │  ├─ dashboard/      # StatCard, graphiques (barres, anneau), journal d'activité
│  │  ├─ layout/         # En-têtes public/dashboard, pied de page, barre latérale, bannière démo
│  │  ├─ property/       # Cartes, filtres, galerie, badges de statut, modales de gestion/revue
│  │  └─ visits/         # Carte de visite (3 perspectives) et formulaire de demande
│  ├─ contexts/          # AuthContext, FavoritesContext, ToastContext
│  ├─ data/              # TOUTES les données fictives centralisées (annonces, quartiers, comptes, visites, activité, paramètres, médias)
│  ├─ hooks/             # Hooks TanStack Query et contexte (useProperties, useVisits, useUsers…)
│  ├─ layouts/           # PublicLayout, AuthLayout, DashboardLayout
│  ├─ pages/
│  │  ├─ public/         # Home, Properties, PropertyDetail, Neighborhoods, About, Contact, PrivacyPolicy, CookiePolicy, NotFound
│  │  ├─ auth/           # Login, Register, ForgotPassword
│  │  ├─ user/           # AccountDashboard, Favorites, Visits, Profile
│  │  ├─ agent/          # AgentDashboard, AgentProperties, PropertyCreate, PropertyEdit, AgentVisits
│  │  └─ admin/          # AdminDashboard, AdminProperties, AdminUsers, AdminNeighborhoods, AdminActivity, AdminSettings
│  ├─ routes/            # AppRoutes, ProtectedRoute, RoleGuard
│  ├─ services/
│  │  ├─ api/            # apiClient + services (auth, property, visit, user, neighborhood, activity, settings)
│  │  ├─ mock/           # Base de démonstration en mémoire, persistée dans localStorage
│  │  └─ storage/        # localStorageService (préfixe ndako:)
│  ├─ types/             # Types partagés (snake_case aligné sur la future API)
│  ├─ utils/             # Formatage (FCFA, dates), libellés, validateurs Zod, filtres, statuts
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ index.css
├─ .env.example
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

Principes clés :

- **Aucune donnée fictive dans les pages ou composants** : tout provient de `src/data` ou de la couche `services`.
- **Services = contrat d’API** : chaque service expose des méthodes asynchrones (`list`, `getById`, `create`, `update`, `submitForValidation`, `approve`, `reject`, `changeAvailability`, etc.) et documente les endpoints REST prévus.
- **TanStack Query** gère le cache et l’invalidation après mutation (annonces, quartiers, visites, activité, utilisateurs, paramètres).
- **Tailwind CSS v4** : jetons de thème déclarés dans `@theme` (`src/index.css`), utilitaires personnalisés (`eyebrow`, `skeleton`, `no-scrollbar`, etc.), aucune configuration JavaScript séparée.

---

## Données de démonstration

Tout est centralisé dans `src/data/` :

- **21 annonces fictives** (`NDK-001` à `NDK-021`) : 13 publiées et visibles, 3 en attente de validation, 1 brouillon, 1 rejetée avec motif, 1 louée, 1 indisponible, 1 archivée. Chaque annonce possède 2 à 6 photos, des prix en **FCFA**, des quartiers de Brazzaville et des coordonnées propriétaire privées.
- **10 quartiers** : Bacongo, Poto-Poto, Moungali, Ouenze, Talangaï, Mfilou, Makélékélé, Mpila, Madibou, Djiri. Les compteurs de logements publiés, total et loyer minimum sont **calculés dynamiquement** à partir des annonces.
- **9 comptes** : 1 administrateur, 3 agents partenaires, 5 locataires, avec favoris et visites pré-remplis.
- **10 demandes de visite** (`VIS-0001` à `VIS-0010`) couvrant tous les statuts, avec des dates calculées par rapport à aujourd’hui pour que la démo reste d’actualité.
- **12 entrées initiales** dans le journal d’activité.
- **Paramètres par défaut** et **tendance mensuelle** agrégée sur 6 mois (données de démonstration distinctes des annonces enregistrées).

Les dates de démonstration sont générées relativement à la date du jour (`src/data/seedHelpers.ts`), puis figées dans la base locale au premier chargement.

---

## Mode démo et API-ready

La couche `src/services/api/` bascule entre deux modes grâce à deux variables d’environnement (voir `.env.example`) :

| Variable | Valeur par défaut | Rôle |
| --- | --- | --- |
| `VITE_USE_MOCK_API` | `true` | `true` (ou absente) : base locale de démonstration. `false` : appels HTTP réels via `fetch`. |
| `VITE_API_URL` | `/api` | URL de base de l’API REST (ex. `https://api.exemple.cg/api`). |

En mode démo :

- la base est initialisée à partir de `src/data` et persistée dans `localStorage` sous la clé `ndako:demo.database.v1` (version 3) ;
- la session simulée est stockée sous `ndako:auth.session` (jeton local non signé) ;
- une latence réseau artificielle est ajoutée pour rendre les états de chargement réalistes ;
- les règles métier (rôles, transitions, validation, confidentialité) sont appliquées côté service.

Pour brancher une API Laravel :

1. Définir `VITE_USE_MOCK_API=false` et `VITE_API_URL=…` dans `.env`.
2. Implémenter les endpoints documentés en tête de chaque service (`authService`, `propertyService`, `visitService`, `userService`, `neighborhoodService`, `activityService`, `settingsService`).
3. Le client HTTP (`apiClient`) ajoute automatiquement le jeton `Bearer` stocké et normalise les erreurs (`ApiError`).

---

## Réinitialisation de la démo

- **Depuis l’interface** : `/admin/settings` → « Réinitialiser les données de démo » (confirmation requise, rechargement automatique).
- **Manuellement** : supprimez les clés `ndako:*` du localStorage du navigateur (ou `localStorage.clear()`), puis rechargez la page.

> La réinitialisation efface toutes les modifications locales : annonces créées ou modifiées, validations, visites, comptes ajoutés, favoris, mots de passe modifiés, journal d’activité et paramètres.

---

## Charte graphique

| Rôle | Couleur |
| --- | --- |
| Primaire (vert forêt profond) | `#123C32` |
| Secondaire (vert émeraude) | `#1D765B` |
| Arrière-plan | `#F8F9F6` |
| Surface | `#FFFFFF` |
| Texte | `#202B27` |
| Accent (doré discret) | `#C8A96B` |

- Titres : **Fraunces** (police variable, `font-display`).
- Texte courant : **Plus Jakarta Sans** (police variable, `font-sans`).
- Icônes : **Lucide**.
- Animations discrètes : apparition en fondu, élévation légère des cartes, squelettes de chargement, toasts.

---

## Crédits photographiques

Les photographies d’intérieurs et d’architecture proviennent d’**Unsplash** et sont utilisées à titre illustratif (elles ne représentent pas les biens fictifs de la démo).

Les photos de quartiers et de la ville de Brazzaville proviennent de **Wikimedia Commons** et sont créditées sur la page `/about#credits` (section « Crédits photographiques ») ainsi que dans les données `src/data/media.ts` :

- Bokoba veroly · CC BY-SA 4.0
- Prével EPOTA · CC BY-SA 4.0
- NGOULOU BATALA Ryddhel · CC BY-SA 4.0
- Detsed1 · CC BY-SA 4.0
- Mayelamaku · CC0
- Xavier Hakiza · CC BY-SA 4.0
- Oscar W. Rasson · CC BY 2.0

---

## Limites connues de la démonstration

- Aucune sécurité réelle : mots de passe stockés localement, jeton non signé, rôles vérifiés côté client uniquement.
- Les données sont propres à chaque navigateur (localStorage) et ne sont pas synchronisées entre appareils.
- Le formulaire de contact, le mot de passe oublié et les e-mails ne sont pas réellement envoyés.
- Aucun paiement, aucune messagerie temps réel, aucun envoi de SMS.
- L’image illustrative d’un quartier peut ne pas se charger si Wikimedia Commons est inaccessible ; un texte de remplacement est alors affiché.

---

© Ndako — projet de démonstration frontend. Brazzaville, République du Congo.
