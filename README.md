# Mon Hôtel — Logiciel de gestion d'hôtel, restaurant et bar

Application web interne en français destinée à un établissement unique : hôtel (20 chambres), restaurant (7 tables) et bar.

- **Cahier des charges (référence fonctionnelle) :** [`docs/Cahier_des_charges_Hotel_V1_2.md`](docs/Cahier_des_charges_Hotel_V1_2.md)
- **Journal des décisions :** [`docs/DECISIONS.md`](docs/DECISIONS.md)

## État du projet

**Lot 0 — initialisation du socle : terminé le 26/12/2026** (tag `lot-0` poussé sur le commit `d013daf`). **Lot 1 — comptes, rôles, permissions, audit : terminé le 26/12/2026** (backend et frontend ; design : [`docs/DESIGN.md`](docs/DESIGN.md) ; contrats API : [`docs/API.md`](docs/API.md)). **Lot 2 — chambres, états, paramètres : terminé le 26/12/2026** (backend et frontend : écran `/app/chambres` ; données réelles des chambres : DEC-015 ; droits et règle de l'état « Occupée » : DEC-016 ; ergonomie mobile et parcours réception : DEC-017 ; alignement visuel sur la capture de référence : DEC-018 ; couleurs et icônes des états : DEC-019). **Lot 3 — clients et réservations : terminé le 27/12/2026** (backend et frontend : écrans `/app/clients`, `/app/reservations`, `/app/profil` ; DEC-021, DEC-022).

| Étape | Contenu | Statut |
| --- | --- | --- |
| E0 | Poste de travail : MySQL, PHP 8.3, SSH GitHub | Fait |
| E1 | Dépôt Git : `.gitignore`, `.gitattributes`, README, premier commit | Fait |
| E2 | Backend Laravel (`backend/`) | Fait |
| E3 | Frontend React + Vite + TypeScript (`frontend/`) | Fait |
| E4 | Liaison API ↔ SPA (tests de fumée) | Fait |
| E5 | Qualité et tests | Fait |
| E6 | Documentation de socle | Fait |
| E8 | Démonstration de fin de lot | Fait |

Le tag Git `lot-0` (DEC-007) a été créé et poussé sur le commit de clôture `d013daf`.

Le lot 1 est en place de bout en bout : authentification Sanctum (nom d'utilisateur court, mot de passe temporaire, 5 tentatives/minute), comptes, rôles fixes, permissions granulaires, journal d'audit, et les écrans correspondants du SPA (connexion, accueil, utilisateurs, rôles & permissions, audit, mon profil, état du système).

Le **lot 2** est en place de bout en bout : les 20 chambres réelles (noms uniques, 2 catégories de 10 : « En bas » / « En haut »), la grille tarifaire du §5.3 par catégorie, les états Libre / Occupée / À nettoyer / En maintenance, les permissions `rooms.view`, `rooms.manage` et `rooms.status`, l'audit des modifications, et l'écran **Chambres** (`/app/chambres`) : plan des chambres en deux sections, pensé pour téléphone et tablette ; la réception change l'état en deux clics sans pouvoir renommer une chambre, et l'état « Occupée » n'est jamais choisi à la main (DEC-016, DEC-017).

Après validation du lot 2 (tag `lot-2`) : **thème clair / sombre** mémorisé (bouton soleil/lune dans l'en-tête) et en-tête aligné sur la référence `hotel-react` (DEC-020), validés par le propriétaire. Nom officiel confirmé : **KLAMMAN Hôtel** (DEC-006, Q19 close).

**Lot 3 — clients et réservations : terminé le 27/12/2026** (backend et frontend ; DEC-021, DEC-022) : fiches clients, réservations (une chambre, statuts, annulation sans frais, non-présentation manuelle, bouton « Nuit » 22h → 12h le lendemain, montant estimé pour la Nuit ou « À calculer »), disponibilité avec règle de maintenance (chambres disponibles seules proposées), et **Mon profil** (`/app/profil` : e-mail et téléphone modifiables, nom et rôle en lecture seule, changement du mot de passe). Écrans : **Clients** en cartes (`/app/clients`), **Réservations** filtrables (`/app/reservations`) et **Mon profil**, en thème clair et sombre, pensés pour téléphone et tablette. Les lots 4 à 11 suivront l'ordre prévu au §20 du cahier des charges.

Après le lot 3 (DEC-023) : **barres de défilement** fines et discrètes aux couleurs du thème clair et sombre (sans piste ni flèches, défilement natif conservé), **tableaux Utilisateurs et Réservations sans défilement horizontal sur ordinateur** (actions regroupées dans un menu « … » avec infobulle) et **actions toujours accessibles sur téléphone** (colonne d'actions collante à droite).

## Documentation

| Document | Contenu |
| --- | --- |
| [`docs/Cahier_des_charges_Hotel_V1_2.md`](docs/Cahier_des_charges_Hotel_V1_2.md) | Référence fonctionnelle |
| [`docs/DECISIONS.md`](docs/DECISIONS.md) | Journal des décisions (DEC-001 à DEC-023) |
| [`docs/DESIGN.md`](docs/DESIGN.md) | Design system validé et implémenté : palette jaune foncé + gris, composants, écrans |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Architecture du socle, flux d'une requête, outillage |
| [`docs/API.md`](docs/API.md) | Contrats HTTP existants et conventions |
| [`docs/MODELE_DONNEES.md`](docs/MODELE_DONNEES.md) | Tables des lots 0 à 3, seeders, commandes |
| [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md) | Installation complète du poste et dépannage |
| [`docs/RECETTE.md`](docs/RECETTE.md) | Scénarios de recette et démonstration du lot 0 |
| [`docs/AVANCEMENT.md`](docs/AVANCEMENT.md) | Avancement par lot, résultats, questions ouvertes |

## Architecture cible

| Composant | Choix | Décision |
| --- | --- | --- |
| Backend | Laravel — API REST JSON — PHP 8.3 | DEC-002 |
| Base de données | MySQL 8.4, InnoDB, utf8mb4 | DEC-002 |
| Authentification SPA | Laravel Sanctum (cookies de session) | DEC-005 |
| Frontend | React + Vite + TypeScript | DEC-001 |
| Accès local du SPA à l'API | Proxy Vite | DEC-005 |
| Styles du SPA | Tailwind CSS 4 (plugin Vite officiel) | DEC-010 |
| Qualité JS | ESLint + Prettier (+ tri des classes Tailwind) | Cahier §14.2 |
| Tests frontend | Vitest + React Testing Library | Cahier §14.2 |
| Organisation du dépôt | Monorepo `backend/` + `frontend/` + `docs/` | DEC-004 |

## Prérequis de développement (poste Windows)

- **Laragon** : PHP 8.3.38 (extension `zip` activée) et MySQL 8.4.3
- **Node.js** 26 (repli Node 22 en cas d'incompatibilité) — DEC-003
- **Composer** 2.8, **Git** 2.56
- **VS Code**

## Structure du dépôt

```text
mon-hotel/
├── .vscode/          # Extensions VS Code recommandées
├── backend/          # API Laravel 13.49 (PHP 8.3, MySQL, Sanctum) — lot 0, étape E2
├── frontend/         # Application React 19 + Vite 8 + TypeScript + Tailwind CSS 4 — lot 0, E3 à E5
├── docs/             # Cahier des charges, décisions et documentation technique
└── _references/      # Modèles et documentation externes locaux — ignoré par Git (non versionné)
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

Outils installés : Laravel 13.49.0, Laravel Sanctum 4.5, PHPUnit 12.5, Laravel Pint, Larastan 3.16, Composer 2.10.3.

La procédure d'installation complète du poste (MySQL, `.env`, dépannage) est décrite dans [`docs/DEPLOIEMENT.md`](docs/DEPLOIEMENT.md).

## Frontend — démarrage local (lots 0, 1 et 2)

Le frontend est une SPA React 19 + Vite 8 + TypeScript + Tailwind CSS 4 (`frontend/`). Elle propose l'écran de connexion et l'espace interne : Accueil, **Chambres** (lot 2 : plan des chambres en deux sections, états et tarifs par catégorie), **Réservations** (lot 3 : liste filtrable, création/modification avec bouton « Nuit », annulation, non-présentation), **Clients** (lot 3 : cartes avec initiales, nom, téléphone, nombre de réservations), Utilisateurs, Rôles & permissions, Journal d'audit, **Mon profil** (e-mail et téléphone modifiables, nom et rôle en lecture seule, mot de passe), État du système — chacun filtré par les permissions du rôle (design : `docs/DESIGN.md`). Le **thème clair / sombre** se bascule avec le bouton soleil/lune de l'en-tête et le choix est mémorisé dans le navigateur (DEC-020).

**Prérequis** : Node.js 26 (`.nvmrc` et champ `engines` du `package.json` — DEC-003) et le backend démarré sur `http://localhost:8000`.

```powershell
Set-Location C:\laragon\www\mon-hotel\frontend

npm install            # dépendances (verrouillées dans package-lock.json)
npm run dev            # serveur de développement : http://localhost:5173
npm run test           # Vitest + React Testing Library
npm run lint           # ESLint
npm run format:check   # Prettier (npm run format pour corriger)
npm run build          # vérification TypeScript + build de production (dist/)
npm run check          # tout : format, lint, tests et build
```

- **Page à ouvrir dans le navigateur :** <http://localhost:5173> (backend lancé en parallèle sur le port 8000) : écran de connexion, puis espace interne (Accueil, Chambres, Réservations, Clients, Utilisateurs, Rôles & permissions, Journal d'audit, Mon profil, État du système) selon le rôle.
- Le SPA n'appelle jamais l'API en direct : le proxy Vite relaie `/api` et `/sanctum` vers `http://localhost:8000`, ce qui garde le cookie de session Sanctum sur une seule origine (décision DEC-005). La cible du proxy se change avec la variable d'environnement `VITE_API_PROXY_TARGET`.
- Si le backend n'est pas démarré, l'écran affiche l'état « erreur » en français et un bouton « Réessayer » (cahier des charges §4.2).
- Tous les appels HTTP passent par `src/services/api/` (`fetch` avec `credentials: 'include'`) ; le détail technique d'une erreur serveur n'est jamais affiché (§13.1).
- Arborescence alignée sur le §14.4 : `src/app/` (routeur, configuration), `src/components/` (gabarit et composants d'interface), `src/features/` (écrans par fonctionnalité), `src/services/api/`, `src/hooks/`, `src/utils/`, `src/styles/`.
- Styles : **Tailwind CSS 4** (décision DEC-010), plugin Vite officiel `@tailwindcss/vite` et tri des classes par Prettier. Les jetons de thème (couleurs, police) sont dans `src/styles/app.css` (`@theme`).
- Tests de fumée de la liaison : `frontend/src/**/*.test.ts(x)` (fetch simulé) et `backend/tests/Feature/SpaLinkTest.php` (CORS avec credentials, préflight, route CSRF de Sanctum).

Outils installés : React 19.3, React Router 8.5, Vite 8.4, TypeScript 6.0, Tailwind CSS 4.3, ESLint 10, Prettier 3.10, Vitest 5.1, React Testing Library 16.3, jsdom 31.

## Qualité et tests

| Périmètre | Commande | Résultat (lot 3 terminé) |
| --- | --- | --- |
| Tests backend | `& $php artisan test` | 94 tests, 785 assertions |
| Style backend | `& $php $composer lint` | Pint conforme |
| Analyse backend | `& $php $composer analyse` | PHPStan niveau 5 : 0 erreur |
| Frontend (tout) | `npm run check` | Prettier, ESLint, 57 tests, build : OK |

Le détail des scénarios et les résultats observés sont dans [`docs/RECETTE.md`](docs/RECETTE.md) ; l'état d'avancement est suivi dans [`docs/AVANCEMENT.md`](docs/AVANCEMENT.md).

## Règles de travail

Le cahier des charges est la référence fonctionnelle. Aucune règle métier ne doit être supposée : les décisions prises sont tracées dans `docs/DECISIONS.md` et les questions encore ouvertes sont listées au §24 du cahier des charges.
