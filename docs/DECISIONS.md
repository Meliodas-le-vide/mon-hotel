# Journal des décisions — Projet Mon Hôtel (KLANMAN Hôtel)

**Référence fonctionnelle :** [`Cahier_des_charges_Hotel_V1_2.md`](Cahier_des_charges_Hotel_V1_2.md) — version 1.2 du 26/12/2026.

Règle appliquée (§23.1 du cahier des charges) : aucune règle métier et aucun choix technique structurant n'est introduit sans être tracé ici avec sa question, ses options, la décision retenue, la personne qui a validé, la date et les sections concernées du cahier des charges. Un agent IA ne doit jamais inventer une règle pour combler un manque.

## Vue d'ensemble

| Réf. | Sujet | Décision | Validée par | Date |
| --- | --- | --- | --- | --- |
| DEC-001 | Langage du frontend | TypeScript | Propriétaire du projet | 26/12/2026 |
| DEC-002 | Pile locale PHP / MySQL | PHP 8.3 et MySQL 8.4 de Laragon | Propriétaire du projet | 26/12/2026 |
| DEC-003 | Version de Node.js | Node 26, repli Node 22 si incompatibilité | Propriétaire du projet | 26/12/2026 |
| DEC-004 | Organisation du dépôt | Monorepo `backend/` + `frontend/` + `docs/` | Propriétaire du projet | 26/12/2026 |
| DEC-005 | Authentification SPA et accès local à l'API | Sanctum configuré dès le lot 0 + proxy Vite | Propriétaire du projet | 26/12/2026 |
| DEC-006 | Nom affiché de l'établissement | « KLANMAN Hôtel » (provisoire) | Propriétaire du projet | 26/12/2026 |
| DEC-007 | Organisation Git | `main`, un commit par étape, branche par lot, tag `lot-0` | Propriétaire du projet | 26/12/2026 |
| DEC-008 | Périmètre du lot 0 | Socle technique + Sanctum/CORS configurés, sans route de login ni table métier | Propriétaire du projet | 26/12/2026 |
| DEC-009 | Bar : aucune imputation sur chambre | Interdiction absolue pour tous les profils (RG018) — cahier des charges corrigé | Propriétaire du projet | 26/12/2026 |
| DEC-010 | Styles du SPA | Tailwind CSS 4 (plugin Vite officiel) | Propriétaire du projet | 26/12/2026 |

---

## DEC-001 — Langage du frontend

- **Question :** JavaScript ou TypeScript pour l'application React (§1.2, marqué « À CONFIRMER ») ?
- **Options étudiées :** JavaScript ; TypeScript.
- **Décision retenue :** TypeScript.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.2, §14.2, §14.4.

## DEC-002 — Pile locale PHP / MySQL

- **Question :** Quelle pile PHP/MySQL utiliser sur le poste de développement (deux installations PHP coexistent : Herd Lite 8.5 sans MySQL, Laragon PHP 8.3 + MySQL 8.4) ?
- **Options étudiées :** PHP 8.5 (Herd Lite) ; PHP 8.3 + MySQL 8.4 (Laragon).
- **Décision retenue :** PHP 8.3.38 et MySQL 8.4.3 de Laragon. L'extension `zip` a été activée dans le `php.ini` de Laragon pour Composer. Les versions exactes de Laravel seront verrouillées dans `composer.lock`.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §14.2, §1.2.

## DEC-003 — Version de Node.js

- **Question :** Quelle version de Node.js retenir (26.15.1 installée via fnm, 22 disponible dans Laragon) ?
- **Options étudiées :** Node 26 ; Node 22.
- **Décision retenue :** Node 26 ; repli sur Node 22 si une incompatibilité est constatée avec Vite, Vitest ou React Testing Library. La version retenue sera figée (`.nvmrc` + champ `engines`).
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §14.2.

## DEC-004 — Organisation du dépôt

- **Question :** Deux dépôts séparés (API, SPA) ou un seul dépôt ?
- **Options étudiées :** dépôts séparés ; monorepo.
- **Décision retenue :** monorepo `mon-hotel/` avec `backend/` (Laravel), `frontend/` (React) et `docs/` (déjà présent). Dépôt distant : `git@github.com:Meliodas-le-vide/mon-hotel.git`.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.2, §14.3, §14.4, §22.

## DEC-005 — Authentification SPA et accès local à l'API

- **Question :** Comment le SPA React joint-il l'API Laravel avec Sanctum en développement ?
- **Options étudiées :** vhosts distincts avec partage de cookie de domaine ; proxy Vite vers l'API.
- **Décision retenue :** Sanctum est installé et configuré dès le lot 0 (CORS + domaines stateful) et le SPA passe par le proxy Vite (`/api`, `/sanctum`). Les routes de connexion et les écrans d'authentification restent dans le lot 1.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.2, §13.1, §16.

## DEC-006 — Nom affiché de l'établissement

- **Question :** Quel nom afficher dans l'application (Q19) ?
- **Options étudiées :** attendre la réponse à Q19 ; utiliser le nom provisoire du cahier des charges.
- **Décision retenue :** « KLANMAN Hôtel » à titre **provisoire** (`APP_NAME`). La question Q19 reste ouverte.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** en-tête du cahier des charges, §24 (Q19).

## DEC-007 — Organisation Git

- **Question :** Quelles conventions de versionnement appliquer ?
- **Décision retenue :** branche `main`, un commit par étape de travail, une branche dédiée par lot si nécessaire, tag `lot-0` à la clôture du lot 0. Le fichier `.env` n'est jamais versionné.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.2, §13.1, §23.2.

## DEC-008 — Périmètre du lot 0

- **Question :** Que contient exactement le lot 0 « Initialisation Laravel, React, MySQL, Git » ?
- **Décision retenue :** socle technique uniquement : dépôt Git propre, projet Laravel configuré (Sanctum + CORS installés et configurés), bases MySQL et base de test créées, projet React/Vite/TypeScript configuré, outillage qualité, tests de fumée sur `/up` et un point de santé de l'API, documentation de socle. Sont exclus : modèles et tables métier, seeders métier, rôles et permissions (lot 1), chambres (lot 2), règles tarifaires (lot 4), FNE (lot 5), toute donnée réelle ou paiement fictif.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §20 (lot 0), §21.5, §22, §23.3.

## DEC-009 — Bar : aucune imputation sur chambre (correction du cahier des charges)

- **Question :** Le bar peut-il imputer une consommation sur un séjour ou une chambre ? Le cahier des charges était contradictoire : le §7.2 listait cette action parmi celles du personnel de bar et la matrice §2.3 accordait « Selon autorisation » au responsable bar, alors que §3.6, §7.4, §9.2, RG018, RG024 et §23.3 l'interdisent.
- **Options étudiées :** (a) autoriser le bar à imputer comme le restaurant ; (b) interdire toute imputation depuis le bar.
- **Décision retenue :** **(b) interdiction absolue.** Le bar ne vend jamais à crédit et aucune vente du bar ne peut être imputée sur un séjour ou une chambre, pour aucun profil (admin, gérant, réception, serveur, responsable bar inclus). Seul le restaurant peut imputer une commande autorisée sur un séjour identifié (RG024, RG025).
- **Corrections appliquées au cahier des charges :**
  - §7.2 — la puce « Imputer la consommation à un séjour lorsque le client est hébergé et identifié » est supprimée et remplacée par la règle d'interdiction (renvoi RG018, §7.4, §9.2).
  - §2.3 — matrice des permissions : la colonne « Resp. bar » de la ligne « Imputer une consommation à une chambre » passe de « Selon autorisation » à « Non » ; une précision est ajoutée sous la matrice.
- **Remarque de lecture :** le point 17 du §1.3 (« régler séparément une consommation ou de l'ajouter à la facture d'un client hébergé ») reste formulé de façon générale ; il doit être lu avec RG018 et la présente décision : cette possibilité ne concerne que le restaurant, jamais le bar.
- **Question connexe encore ouverte :** Q24 — une boisson servie à table au restaurant peut-elle être imputée sur la chambre ? Non tranchée à ce jour.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.3 (point 17), §2.3, §3.6, §7.2, §7.4, §9.2, RG018, RG024, §23.3.

## DEC-010 — Styles du SPA : Tailwind CSS

- **Question :** Quelle solution de style retenir pour le SPA React : Tailwind CSS (proposé au §1.2 et au §14.2 du cahier des charges) ou CSS natif ?
- **Options étudiées :** CSS natif (feuille de style unique, aucune dépendance de style) ; Tailwind CSS 4 avec le plugin Vite officiel `@tailwindcss/vite`.
- **Décision retenue :** **Tailwind CSS 4**, installé en dépendance de développement (`tailwindcss` 4.3.5 et `@tailwindcss/vite` 4.3.5, compatibles Vite 8), avec tri des classes au formatage (`prettier-plugin-tailwindcss`). La feuille `frontend/src/styles/app.css` importe Tailwind, déclare les jetons de thème (`@theme` : couleurs, police) et les règles de base (focus visible, fond, texte). Les composants du socle (gabarit, page « État du système », page 404, badge d'état) ont été migrés vers les classes utilitaires ; l'ancienne feuille CSS native est supprimée.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.2, §13.3 (lisibilité, contraste, cibles tactiles), §14.2, §23.1.
- **Remarque :** Tailwind reste un outil de présentation ; les règles métier, calculs et contrôles d'accès restent côté backend (§1.2, §14.1). La question ouverte notée à l'étape E3 est donc close.

---

## Questions encore ouvertes

Elles restent listées au §24 du cahier des charges (Q01 à Q27) et ne doivent pas être tranchées par hypothèse. Les décisions ci-dessus ne les modifient pas, à l'exception des points explicitement corrigés par DEC-009 (§7.2 et §2.3).

Question ouverte hors §24, apparue à l'étape E3 et **close à l'étape E5** : le choix des styles du SPA (Tailwind CSS ou CSS natif) est tranché par la décision **DEC-010** en faveur de Tailwind CSS 4, installé et utilisé par le socle.

