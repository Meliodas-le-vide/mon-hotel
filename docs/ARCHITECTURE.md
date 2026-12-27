# Architecture technique — Mon Hôtel (lot 0)

Ce document décrit l'architecture **réellement en place** à la fin du lot 0 (socle technique). Les règles métier et les écrans métier viendront lot par lot ; la référence fonctionnelle reste le [cahier des charges](Cahier_des_charges_Hotel_V1_2.md) (§14.1, §14.2).

## 1. Vue d'ensemble

```text
Navigateur (http://localhost:5173)
   │  SPA React 19 + Vite 8 + TypeScript 6 + Tailwind CSS 4
   │  fetch('/api/...') sur l'origine du SPA (cookie de session Sanctum)
   ▼
Proxy Vite (développement)  ──/api, /sanctum──▶  API Laravel 13.49 (PHP 8.3, http://localhost:8000)
                                                    │  Sanctum (cookies de session), CORS avec credentials
                                                    ▼
                                                 MySQL 8.4 (mon_hotel / mon_hotel_testing)
```

- **Frontend** (`frontend/`) : affiche les écrans, gère les interactions, appelle l'API, présente les erreurs. Il ne contient **aucune** règle financière ou métier faisant autorité (§1.2, §14.1).
- **Backend** (`backend/`) : expose l'API REST JSON, authentifiera et vérifiera les permissions (lot 1), valide les données, applique les règles métier et les transactions SQL, journalisera l'audit.
- **Base MySQL** : stocke les données, garantit les relations et l'intégrité.

## 2. Flux d'une requête (§14.5)

1. React envoie une requête HTTP à l'API (via le proxy en développement).
2. Laravel vérifie la session et l'utilisateur (Sanctum — actif dès le lot 0, routes de connexion au lot 1).
3. Middleware et Policy vérifient les permissions (lot 1).
4. Une Form Request valide les données (routes métier à venir).
5. Le contrôleur délègue à une Action ou un Service.
6. Le backend applique les règles métier dans une transaction si nécessaire.
7. MySQL enregistre les changements.
8. Le backend renvoie une réponse JSON structurée (jamais de trace technique, §13.1).
9. React met à jour l'écran (états chargement / succès / erreur, §4.2).

Au lot 0, seules les étapes 1, 2, 8 et 9 existent, avec un point de santé sans donnée métier.

## 3. Backend — arborescence et conventions

```text
backend/
├── app/Http/Controllers/      # Controller de base (aucun contrôleur métier au lot 0)
├── app/Models/User.php        # Modèle Eloquent par défaut
├── app/Providers/             # AppServiceProvider
├── bootstrap/app.php          # statefulApi Sanctum, réponses JSON pour api/*, santé /up
├── config/cors.php            # origines autorisées (FRONTEND_URL), credentials
├── config/sanctum.php         # domaines stateful (SANCTUM_STATEFUL_DOMAINS)
├── database/migrations/       # tables par défaut + personal_access_tokens
├── routes/api.php             # GET /api/health uniquement
├── routes/web.php             # GET / (page d'accueil Laravel par défaut)
├── tests/Feature/             # HealthTest, SpaLinkTest, ExampleTest
├── phpstan.neon               # Larastan niveau 5 (app, routes, tests)
├── phpunit.xml                # base mon_hotel_testing, suites Feature
└── .env.example               # variables d'environnement sans secret
```

Conventions : commentaires et interface en français, réponses JSON, validation et permissions toujours côté backend (§13.1). L'organisation cible (`Actions/`, `Services/`, `Policies/`, `Enums/`, §14.3) sera créée au fur et à mesure des besoins réels, sans fichiers vides.

## 4. Frontend — arborescence et conventions

```text
frontend/
├── index.html                 # lang="fr", titre « KLAMMAN Hôtel — Gestion »
├── vite.config.ts             # plugin React, plugin Tailwind, proxy /api et /sanctum
├── vitest.config.ts           # hérite de la config Vite, environnement jsdom
├── eslint.config.js           # ESLint 10 (flat config) + typescript-eslint + react-hooks
├── .prettierrc.json           # Prettier + tri des classes Tailwind
└── src/
    ├── main.tsx               # point d'entrée, StrictMode
    ├── app/                   # App, config (nom d'établissement), router (React Router 8)
    ├── components/layout/     # AppLayout (en-tête, navigation, pied de page)
    ├── components/ui/         # StatusBadge, styles de boutons
    ├── features/system/       # HealthPage (« État du système »), NotFoundPage
    ├── hooks/                 # useApiHealth (états chargement / succès / erreur)
    ├── services/api/          # client fetch centralisé, health.ts
    ├── styles/app.css         # import Tailwind, jetons @theme, règles de base
    ├── test/setup.ts          # jest-dom + nettoyage après chaque test
    └── utils/                 # formatage de dates en français
```

Conventions : les appels HTTP sont centralisés dans `src/services/api/` (§14.4) ; les composants métier seront rangés par fonctionnalité (`features/hotel`, `features/restaurant`…) ; l'interface est en français et les états ne reposent jamais sur la couleur seule (§4.2, §13.3).

## 5. Sécurité du socle

| Sujet | Mise en œuvre | Référence |
| --- | --- | --- |
| Session SPA | Cookie de session Sanctum ; `credentials: 'include'` dans le client fetch ; `statefulApi()` dans `bootstrap/app.php` | DEC-005 |
| Origine | Proxy Vite (`/api`, `/sanctum`) : une seule origine en développement ; CORS avec `supports_credentials` pour `FRONTEND_URL` | DEC-005 |
| CSRF | Route `/sanctum/csrf-cookie` disponible ; protection active sur les futures routes stateful | §13.1 |
| Secrets | `.env` ignoré par Git, `.env.example` sans secret | §13.1 |
| Erreurs | Réponses JSON pour `api/*` ; le client remplace tout message 5xx par un message générique français | §13.1 |
| Validation | Toute validation de données sera faite côté backend (lot 1 et suivants) | §13.1 |

## 6. Qualité et tests

| Périmètre | Outils | Commande |
| --- | --- | --- |
| Backend — style | Laravel Pint | `& $php $composer lint` |
| Backend — analyse | Larastan / PHPStan niveau 5 | `& $php $composer analyse` |
| Backend — tests | PHPUnit 12 sur MySQL `mon_hotel_testing` | `& $php artisan test` |
| Frontend — format | Prettier (+ tri des classes Tailwind) | `npm run format:check` |
| Frontend — lint | ESLint 10 + typescript-eslint | `npm run lint` |
| Frontend — tests | Vitest 5 + React Testing Library 16 (jsdom) | `npm run test` |
| Frontend — build | `tsc -b` + `vite build` | `npm run build` |
| Frontend — tout | chaîne complète | `npm run check` |

## 7. Décisions structurantes

| Réf. | Décision |
| --- | --- |
| DEC-001 | TypeScript pour le frontend |
| DEC-002 | PHP 8.3 et MySQL 8.4 de Laragon |
| DEC-003 | Node 26 (repli Node 22 si incompatibilité) |
| DEC-004 | Monorepo `backend/` + `frontend/` + `docs/` |
| DEC-005 | Sanctum dès le lot 0 + proxy Vite |
| DEC-006 | Nom affiché « KLAMMAN Hôtel » (officiel, Q19 close le 27/12/2026) |
| DEC-007 | Git : `main`, un commit par étape, tag `lot-0` à la clôture |
| DEC-008 | Périmètre du lot 0 (socle sans table ni route métier) |
| DEC-009 | Bar : aucune imputation sur chambre |
| DEC-010 | Tailwind CSS 4 pour les styles du SPA |

Le détail est dans [`DECISIONS.md`](DECISIONS.md).

## 8. Ce qui n'existe pas encore (lot 0)

Aucune table métier, aucun modèle métier, aucun seeder métier, aucune route de connexion, aucun rôle ni permission, aucun écran hôtel / restaurant / bar / finance (DEC-008). Ces éléments arrivent dans l'ordre du §20 du cahier des charges.
