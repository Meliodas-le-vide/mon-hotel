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
| E2 | Backend Laravel (`backend/`) | À faire |
| E3 | Frontend React + Vite + TypeScript (`frontend/`) | À faire |
| E4 | Liaison API ↔ SPA (tests de fumée) | À faire |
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
| Organisation du dépôt | Monorepo `backend/` + `frontend/` + `docs/` | DEC-004 |

## Prérequis de développement (poste Windows)

- **Laragon** : PHP 8.3.38 (extension `zip` activée) et MySQL 8.4.3
- **Node.js** 26 (repli Node 22 en cas d'incompatibilité) — DEC-003
- **Composer** 2.8, **Git** 2.56
- **VS Code**

## Structure du dépôt

```text
mon-hotel/
├── backend/          # API Laravel (créé à l'étape E2 du lot 0)
├── frontend/         # Application React + Vite + TypeScript (étape E3)
└── docs/             # Cahier des charges, décisions, puis documentation technique
```

## Commandes de démarrage

Elles seront documentées dans `docs/DEPLOIEMENT.md` (étape E6 du lot 0), au fur et à mesure de la création des projets Laravel (E2) et React (E3).

## Règles de travail

Le cahier des charges est la référence fonctionnelle. Aucune règle métier ne doit être supposée : les décisions prises sont tracées dans `docs/DECISIONS.md` et les questions encore ouvertes sont listées au §24 du cahier des charges.
