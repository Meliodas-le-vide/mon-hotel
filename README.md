# Mon Hôtel — Logiciel de gestion d'hôtel, restaurant et bar

Application web interne en français destinée à un établissement unique : hôtel (20 chambres), restaurant (7 tables) et bar.

- **Cahier des charges (référence fonctionnelle) :** [`docs/Cahier_des_charges_Hotel_V1_2.md`](docs/Cahier_des_charges_Hotel_V1_2.md)
- **Journal des décisions :** [`docs/DECISIONS.md`](docs/DECISIONS.md)

## État du projet

**Lot 0 — initialisation du socle (en cours).**

| Étape | Contenu | Statut |
| --- | --- | --- |
| E0 | Poste de travail : MySQL, PHP 8.3, SSH GitHub | Fait |
| E1 | Dépôt Git : `.gitignore`, `.gitattributes`, README, premier commit | Fait |
| E2 | Backend Laravel (`backend/`) | Fait |
| E3 | Frontend React + Vite + TypeScript (`frontend/`) | Fait |
| E4 | Liaison API ↔ SPA (tests de fumée) | Fait |
| E5 | Qualité et tests | À faire |
| E6 | Documentation de socle | À faire |
| E8 | Démonstration de fin de lot | À faire |

Aucune fonctionnalité métier n'est encore développée : les lots 1 à 11 suivront l'ordre prévu au §20 du cahier des charges.

## Architecture cible

| Composant | Choix | Décision |
| --- | --- | --- |
| Backend | Laravel — API REST JSON — PHP 8.3 | DEC-002 |
| Base de données | MySQL 8.4, InnoDB, utf8mb4 | DEC-002 |
| Authentification SPA | Laravel Sanctum (cookies de session) | DEC-005 |
| Frontend | React + Vite + TypeScript | DEC-001 |
| Accès local du SPA à l'API | Proxy Vite | DEC-005 |
| Qualité JS | ESLint + Prettier | Cahier §14.2 |
| Tests frontend | Vitest + React Testing Library | Cahier §14.2 |
| Styles du SPA | CSS natif au lot 0 (Tailwind CSS proposé §14.2, non tranché) | À décider |
| Organisation du dépôt | Monorepo `backend/` + `frontend/` + `docs/` | DEC-004 |

## Prérequis de développement (poste Windows)

- **Laragon** : PHP 8.3.38 (extension `zip` activée) et MySQL 8.4.3
- **Node.js** 26 (repli Node 22 en cas d'incompatibilité) — DEC-003
- **Composer** 2.8, **Git** 2.56
- **VS Code**

## Structure du dépôt

```text
mon-hotel/
├── backend/          # API Laravel 13 (PHP 8.3, MySQL, Sanctum) — lot 0, étape E2
├── frontend/         # Application React 19 + Vite 8 + TypeScript — lot 0, étapes E3 et E4
└── docs/             # Cahier des charges, décisions, puis documentation technique
```

## Backend — démarrage local (lot 0, étape E2)

Le backend est une API Laravel 13 (PHP 8.3) qui n'expose pour l'instant que deux points de santé : `/up` (Laravel) et `/api/health` (JSON). Aucune route métier n'existe encore.

**Prérequis** : MySQL de Laragon démarré ; bases `mon_hotel` et `mon_hotel_testing` créées ; utilisateur MySQL `mon_hotel` autorisé sur les deux ; `backend/.env` renseigné (copié depuis `backend/.env.example`, avec `DB_PASSWORD` et `APP_KEY`).

> Sur ce poste, la commande `php` du PATH pointe vers Herd Lite (PHP 8.5). Le projet utilise **PHP 8.3 de Laragon** : appelez-le explicitement.

```powershell
$php = 'C:\laragon\bin\php\php-8.3.38-Win32-vs16-x64\php.exe'
$composer = 'C:\laragon\bin\composer\composer.phar'

Set-Location C:\laragon\www\mon-hotel\backend

& $php artisan serve --port=8000   # http://localhost:8000/up et http://localhost:8000/api/health
& $php artisan migrate             # migrations (tables par défaut + tables Sanctum)
& $php artisan test                # tests PHPUnit (base mon_hotel_testing)
& $php $composer lint              # Laravel Pint (style de code)
& $php $composer analyse           # Larastan / PHPStan niveau 5
```

Outils installés : Laravel 13.11, Laravel Sanctum 4.5, PHPUnit 12.5, Laravel Pint, Larastan 3.16.

La procédure d'installation complète du poste sera documentée dans `docs/DEPLOIEMENT.md` à l'étape E6.

## Frontend — démarrage local (lot 0, étapes E3 et E4)

Le frontend est une SPA React 19 + Vite 8 + TypeScript (`frontend/`). Au lot 0, elle n'affiche qu'un écran « État du système », qui vérifie la liaison avec l'API via `GET /api/health` : aucun écran métier n'existe encore.

**Prérequis** : Node.js 26 (`.nvmrc` et champ `engines` du `package.json` — DEC-003) et le backend démarré sur `http://localhost:8000`.

```powershell
Set-Location C:\laragon\www\mon-hotel\frontend

npm install            # dépendances (verrouillées dans package-lock.json)
npm run dev            # serveur de développement : http://localhost:5173
npm run test           # Vitest + React Testing Library
npm run lint           # ESLint
npm run format:check   # Prettier (npm run format pour corriger)
npm run build          # vérification TypeScript + build de production (dist/)
```

- **Page à ouvrir dans le navigateur :** <http://localhost:5173> (backend lancé en parallèle sur le port 8000).
- Le SPA n'appelle jamais l'API en direct : le proxy Vite relaie `/api` et `/sanctum` vers `http://localhost:8000`, ce qui garde le cookie de session Sanctum sur une seule origine (décision DEC-005). La cible du proxy se change avec la variable d'environnement `VITE_API_PROXY_TARGET`.
- Si le backend n'est pas démarré, l'écran affiche l'état « erreur » en français et un bouton « Réessayer » (cahier des charges §4.2).
- Tous les appels HTTP passent par `src/services/api/` (`fetch` avec `credentials: 'include'`) ; le détail technique d'une erreur serveur n'est jamais affiché (§13.1).
- Arborescence alignée sur le §14.4 : `src/app/` (routeur, configuration), `src/components/` (gabarit et composants d'interface), `src/features/` (écrans par fonctionnalité), `src/services/api/`, `src/hooks/`, `src/utils/`, `src/styles/`.
- Les styles sont en CSS natif : Tailwind CSS est proposé au §14.2 du cahier des charges mais aucune décision ne l'a encore validé (voir `docs/DECISIONS.md`).
- Tests de fumée de la liaison : `frontend/src/**/*.test.ts(x)` (fetch simulé) et `backend/tests/Feature/SpaLinkTest.php` (CORS avec credentials, préflight, route CSRF de Sanctum).

Outils installés : React 19.3, React Router 8.5, Vite 8.4, TypeScript 6.0, ESLint 10, Prettier 3.10, Vitest 5.1, React Testing Library 16.3, jsdom 31.

## Règles de travail

Le cahier des charges est la référence fonctionnelle. Aucune règle métier ne doit être supposée : les décisions prises sont tracées dans `docs/DECISIONS.md` et les questions encore ouvertes sont listées au §24 du cahier des charges.
