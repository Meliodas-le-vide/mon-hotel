# Journal des décisions — Projet Mon Hôtel (KLAMMAN Hôtel)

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
| DEC-006 | Nom affiché de l'établissement | « KLAMMAN Hôtel » — nom officiel confirmé le 27/12/2026 (Q19 close) | Propriétaire du projet | 26/12/2026 |
| DEC-007 | Organisation Git | `main`, un commit par étape, branche par lot, tag `lot-0` | Propriétaire du projet | 26/12/2026 |
| DEC-008 | Périmètre du lot 0 | Socle technique + Sanctum/CORS configurés, sans route de login ni table métier | Propriétaire du projet | 26/12/2026 |
| DEC-009 | Bar : aucune imputation sur chambre | Interdiction absolue pour tous les profils (RG018) — cahier des charges corrigé | Propriétaire du projet | 26/12/2026 |
| DEC-010 | Styles du SPA | Tailwind CSS 4 (plugin Vite officiel) | Propriétaire du projet | 26/12/2026 |
| DEC-011 | Identité visuelle du SPA | Palette jaune foncé + gris froid, icône provisoire, thème clair, police Outfit locale | Propriétaire du projet | 26/12/2026 |
| DEC-012 | Comptes, rôles, permissions et authentification (lot 1) | Nom d'utilisateur court, 6 rôles fixes, permissions par rôle, gestion par l'admin seul | Propriétaire du projet | 26/12/2026 |
| DEC-013 | Journal d'audit du lot 1 | Comptes, rôles/permissions, connexions (succès et échecs) ; jamais de mot de passe ni de jeton | Propriétaire du projet | 26/12/2026 |
| DEC-014 | Routes, écrans et dépendances du frontend (lot 1) | `/connexion` + `/app/...`, 7 écrans, aucune bibliothèque lourde de la référence | Propriétaire du projet | 26/12/2026 |
| DEC-015 | Chambres réelles du lot 2 (Q01) | Noms réels uniques répartis en 2 catégories de 10, 4 états, tarifs du §5.3 | Propriétaire du projet | 26/12/2026 |
| DEC-016 | Droits sur les chambres et règle de l'état « Occupée » | `rooms.manage` (admin, gérant), `rooms.status` (admin, gérant, réception) ; « Occupée » non manuel | Propriétaire du projet | 26/12/2026 |
| DEC-017 | Écran des chambres : ergonomie mobile et parcours réception | Tuiles tactiles, état changé en deux clics sans confirmation supplémentaire, renommage masqué sans `rooms.manage` | Propriétaire du projet | 26/12/2026 |
| DEC-018 | Écran des chambres : alignement sur la capture de référence | Tuiles teinte 200/50/700 (min 64 px), icônes 15 px, en-têtes avec icône « couches », légende à gauche + compteurs à droite, « Occupée » en bleu | Propriétaire du projet | 26/12/2026 |
| DEC-019 | Écran des chambres : couleurs et icônes des états (corrige DEC-018) | Libre en bleu (`info`), Occupée en vert (`success`) ; balai et clé à molette ; bouton d'état courant coloré | Propriétaire du projet | 26/12/2026 |
| DEC-020 | Thème clair / sombre, en-tête du SPA et règle d'inspiration de la référence | Bouton soleil/lune mémorisé, en-tête de la référence sans « View site », langue ni notifications, règle dans `.clinerules/projet.md` | Propriétaire du projet | 27/12/2026 |
| DEC-021 | Lot 3 : clients, réservations, disponibilité et « Mon profil » | Une réservation = une chambre ; statuts, annulation sans frais, non-présentation manuelle ; Nuit 22h→12h ; montant estimé Nuit seulement ; maintenance ; API profil ; Q04/Q05/Q06/Q19 closes | Propriétaire du projet | 27/12/2026 |
| DEC-022 | Frontend du lot 3 : clients en cartes, réservations, « Mon profil » | Cartes clients sans niveaux Gold/Silver ; liste filtrable, Nuit 22h→12h, création de client inline, chambres disponibles seules ; `/app/profil` remplace `/app/mot-de-passe` | Propriétaire du projet | 27/12/2026 |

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
- **Décision retenue :** « KLAMMAN Hôtel » (`APP_NAME`).
- **Précision du 27/12/2026 :** le propriétaire a confirmé le nom officiel **« KLAMMAN Hôtel »** (orthographe corrigée : « KLANMAN » remplacé partout — `APP_NAME` et `VITE_APP_NAME` des `.env` et `.env.example`, textes du SPA, documentation). **Q19 est close.**
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026 (précision du 27/12/2026).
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

## DEC-011 — Identité visuelle du SPA

- **Question :** quelles couleurs, quelle icône, quel thème et quelle police retenir pour le SPA, les couleurs de l'établissement étant le jaune foncé et le gris, sans codes officiels ni logo fournis à ce jour ? Le design doit s'inspirer uniquement de `_references/hotel-react` (sans sa logique).
- **Options étudiées :** codes officiels et logo à attendre ; palette construite autour du jaune foncé et du gris froid de la référence avec une icône provisoire ; mode sombre ou thème clair ; police système ou Outfit.
- **Décision retenue :**
  - **Palette proposée** dans [`DESIGN.md`](DESIGN.md) : échelle `brand-50…950` autour de `#B8860B` (jaune foncé), avec `brand-700` (`#7E5A05`) comme couleur des actions primaires (contraste AA avec le texte blanc) ; **gris froid** `gray-25…950` repris de la référence ; statuts `success`, `warning`, `error`, `info` repris de la référence.
  - **Icône provisoire** : cloche de réception dans un carré jaune foncé (aucun logo fourni).
  - **Thème clair uniquement** au lot 1 ; jetons nommés pour permettre un thème sombre ultérieur.
  - **Police Outfit auto-hébergée** (fichiers `.woff2` locaux, aucun appel réseau — §1.6).
  - Seul le **design** de la référence (MIT, © 2026 Danilo Quinelato) est repris : barre latérale, cartes, plan des chambres, fenêtres modales, badges, écran de connexion, icônes. Aucun store, aucune donnée fictive, aucune logique métier.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §1.6, §13.3, §14.2, §23.1.

## DEC-012 — Comptes, rôles, permissions et authentification (lot 1)

- **Question :** comment traiter les points laissés ouverts par les §2 et §15.1 pour le lot 1 : identifiant de connexion, ensemble de rôles, portée des permissions, gestion des comptes, comptes de démonstration, sécurité des mots de passe ?
- **Décision retenue :**
  - **Identifiant de connexion :** nom d'utilisateur court unique (`username`) ; l'e-mail est facultatif.
  - **Table `users` uniquement** : pas de table `employees` ni de colonne `employee_id` au lot 1 (reporté au lot traitant des employés).
  - **6 rôles fixes** issus du §2.1, avec codes techniques : `admin`, `manager` (gérant), `reception` (réceptionniste), `waiter` (serveur), `bar_manager` (responsable bar), `kitchen_manager` (responsable cuisine). **Aucun rôle personnalisé** : l'administrateur coche ou décoche les permissions des rôles.
  - **Permissions granulaires par code** (ex. `rooms.view`, `reservations.create`, `users.manage`), attribuées **uniquement via les rôles** (`role_permission`) ; un utilisateur peut cumuler plusieurs rôles (`user_role`, §2.2) ; pas de permission directe à l'utilisateur.
  - **Matrice §2.3** appliquée telle quelle ; les cellules « Selon autorisation » et « Non ou limité » ne sont **pas accordées au seed** et peuvent être attribuées par l'administrateur. Précision DEC-009 : aucune permission d'imputation sur chambre pour les rôles du bar.
  - **Gestion des comptes et des rôles réservée à l'administrateur** ; le gérant n'a **aucun accès** (ni lecture) à cette gestion.
  - **Garde-fous :** un administrateur ne peut pas désactiver son propre compte ; impossible de retirer le dernier rôle administrateur actif.
  - **Comptes de démonstration :** un compte fictif par rôle (6), **en local uniquement**. Les mots de passe sont lus dans `backend/.env` (variables dédiées, vides dans `.env.example`) ; ils ne sont **jamais écrits dans Git ni dans la documentation**. Les tests génèrent leurs propres mots de passe aléatoires.
  - **Mot de passe :** 10 caractères minimum ; changement **obligatoire à la première connexion** et après une réinitialisation par l'administrateur ; chaque utilisateur peut changer son propre mot de passe à tout moment.
  - **Limitation des tentatives :** 5 échecs par minute par identifiant + IP, message d'erreur générique, réponse 429 (§13.1, §16).
  - **Compte désactivé :** ne peut plus ouvrir de session (§2.2) et ses requêtes authentifiées sont refusées.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §2.1, §2.2, §2.3, §13.1, §15.1, §16, §22 ; DEC-009.

## DEC-013 — Journal d'audit du lot 1

- **Question :** quels événements tracer dès le lot 1, avec quel contenu, et qui peut consulter le journal ?
- **Décision retenue :**
  - **Événements tracés au lot 1 :** création, modification, désactivation et réactivation d'un compte ; réinitialisation d'un mot de passe par l'administrateur ; changement de mot de passe par l'utilisateur ; modification des rôles d'un utilisateur ; modification des permissions d'un rôle ; **connexion réussie, échec de connexion et déconnexion**. Les autres événements du §18 seront ajoutés avec les lots métier correspondants.
  - **Contenu d'une entrée :** utilisateur responsable (ou identifiant tenté pour un échec de connexion), action, entité, identifiant de l'entité, date UTC, anciennes et nouvelles valeurs utiles, adresse IP, agent utilisateur, identifiant de requête. **Ne jamais enregistrer de mot de passe, de jeton, de cookie ni d'identifiant de session.**
  - **Consultation :** administrateur et gérant uniquement (matrice §2.3), en lecture seule, liste paginée avec filtres (utilisateur, action, période) et détail d'une entrée. Journal **non modifiable** par les utilisateurs et **sans purge**.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §18, §2.3, §13.1.

## DEC-014 — Routes, écrans et dépendances du frontend (lot 1)

- **Question :** quelles routes, quels écrans et quelles dépendances frontend pour le lot 1 ?
- **Décision retenue :**
  - **Routes :** `/connexion` pour la connexion ; espace interne sous `/app/...` ; `/` redirige vers `/app` (ou `/connexion` si non connecté). L'écran « État du système » du lot 0 est **déplacé en `/app/systeme`** (administrateur).
  - **Écrans :** Connexion ; Accueil (`/app`) ; Utilisateurs (`/app/utilisateurs`, admin) ; Rôles & permissions (`/app/roles`, admin) ; Journal d'audit (`/app/audit`, admin et gérant) ; Mon mot de passe (`/app/mot-de-passe`, tout utilisateur connecté, imposé à la première connexion) ; État du système (`/app/systeme`, admin).
  - **Barre latérale :** seuls les écrans livrés sont affichés, dans des sections prêtes à accueillir les lots suivants ; aucune entrée morte. Le masquage côté SPA est ergonomique : les permissions restent vérifiées côté Laravel (§1.2, §13.1).
  - **Dépendances :** aucune bibliothèque de la référence n'est reprise (Zustand, i18n, Formik, Yup, TanStack Table, ApexCharts, PWA) ; formulaires en React contrôlé, tableaux et jeu d'icônes SVG internes, client `fetch` existant (§23.3).
  - Le détail visuel (couleurs, composants, patterns) est dans [`DESIGN.md`](DESIGN.md), à valider avant implémentation.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §4.1, §4.2, §14.4, §23.3.

## DEC-015 — Chambres réelles du lot 2 : noms, catégories, états et tarifs (Q01)

- **Question :** le §5.1 demandait la liste réelle des numéros des 20 chambres et leur répartition exacte par catégorie (Q01). Le propriétaire du projet a fourni les données réelles, qui **remplacent les numéros provisoires** : chaque chambre est identifiée par un **nom**. Quels noms, quelles catégories, quels états et quels tarifs retenir pour le lot 2 ?
- **Données réelles fournies (26/12/2026), à respecter strictement, accents et apostrophes compris :**
  - **Catégorie 1, « En bas » (10 chambres) :** Katiola, Ouélé, Daloa, Yakro, Man, Bouna, Bouaké, Soubré, Daoukro, Divo.
  - **Catégorie 2, « En haut » (10 chambres) :** Ebimpé, M'Bahiakro, Bondoukou, Zuénoula, Adzopé, Grand Alépé, Konaéni, Bongouanou, Dimbokro, Toumodi.
- **Décision retenue :**
  - **Identification par le nom :** la chambre est identifiée par son **nom** (unique en base) à la place du numéro provisoire du §5.1/§15.3. Le « numéro unique » exigé au §5.1 est réalisé par ce nom unique. **Les noms sont modifiables par une personne autorisée** (contrôle par permission côté backend, à préciser — voir point à confirmer).
  - **Deux catégories fixes** : Catégorie 1 « En bas » (10 chambres) et Catégorie 2 « En haut » (10 chambres), soit 20 chambres.
  - **États opérationnels du lot 2 (4 états)** : **Libre**, **Occupée**, **À nettoyer**, **En maintenance**. Cette liste remplace, pour le lot 2, la liste provisoire du §5.2 (Prête, À nettoyer, En nettoyage, En maintenance, Hors service). L'état « Occupée » devra rester cohérent avec les séjours actifs lorsque ceux-ci existeront (lot 4, §5.2) ; au lot 2, il est saisi via l'écran des chambres.
  - **Tarifs :** ceux du **§5.3 (RG005, RG006), par catégorie, inchangés** :
    - Catégorie 1 (« En bas ») : Horaire 1h 3 000 ; 2h 5 000 ; 3h 8 000 ; Repos 10 000 ; Nuit 10 000 ; Séjour 24h 15 000 FCFA.
    - Catégorie 2 (« En haut ») : Horaire 1h 5 000 ; 2h 10 000 ; 3h 15 000 ; Repos 15 000 ; Nuit 15 000 ; Séjour 24h 20 000 FCFA.
  - Les plages horaires des formules « Repos » et « Nuit » (Q02, Q03) restent **non tranchées** : aucun calcul automatique de plage au lot 2, la grille est consultée par catégorie ; le moteur tarifaire et la bascule automatique (Option C) viendront avec les séjours (lot 4).
- **Conséquence sur les questions ouvertes :** **Q01 est close** (données réelles fournies). Q02, Q03 et Q20 restent ouvertes.
- **Point à confirmer avant le codage du lot 2, tranché par DEC-016 :** les permissions de modification d'une chambre (`rooms.manage`) et de changement d'état (`rooms.status`), ainsi que la règle de l'état « Occupée ».
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §2.3, §5.1, §5.2, §5.3, RG005, RG006, §15.3, §18, §24 (Q01).

## DEC-016 — Droits sur les chambres et règle de l'état « Occupée » (lot 2)

- **Question :** qui peut renommer / modifier une chambre et changer son état opérationnel ? L'état « Occupée » peut-il être choisi ou modifié à la main ?
- **Options étudiées :** une seule permission `rooms.manage` pour la fiche et le changement d'état (réception en lecture seule) ; deux permissions distinctes `rooms.manage` (fiche) et `rooms.status` (état) — option retenue et corrigée par le propriétaire du projet.
- **Décision retenue :**
  - **`rooms.view`** (consulter les chambres et les tarifs par catégorie) : comme prévu dans la matrice §2.3 — administrateur, gérant, réceptionniste.
  - **`rooms.manage`** (renommer, changer la catégorie, activer ou désactiver une chambre) : **administrateur et gérant**.
  - **`rooms.status`** (changer l'état opérationnel d'une chambre) : **administrateur, gérant et réceptionniste**.
  - **L'état « Occupée » ne se choisit pas à la main** : il proviendra du check-in au lot 4. L'API refuse une demande de passage à l'état `occupee` (422, message explicite en français).
  - **Une chambre dont l'état courant est « Occupée » ne peut pas changer d'état manuellement** : l'API refuse toute demande (422) ; son état sera mis à jour par les opérations de séjour au lot 4.
  - Les modifications de chambre et les changements d'état sont **audités** (`room.updated`, `room.status_updated` — §18) et contrôlés côté backend par les permissions granulaires (DEC-012).
  - Les deux nouvelles permissions sont ajoutées au catalogue (module « Chambres », 19 permissions au total) et attribuées par le seeder selon les règles ci-dessus ; l'administrateur les reçoit avec l'ensemble du catalogue.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §2.3, §5.1, §5.2, §18, §24 (Q01) ; complète DEC-015 et DEC-012.

## DEC-017 — Écran des chambres : ergonomie mobile et parcours réception (lot 2)

- **Question :** comment décliner le plan des chambres (DESIGN.md §6.1) pour qu'il reste simple à utiliser sur téléphone et tablette, et que la réception change l'état d'une chambre en **deux clics maximum** sans pouvoir la renommer ?
- **Décision retenue :**
  - **Grille adaptée au tactile** : 2 colonnes sur téléphone, 3 sur petite tablette, 4 sur tablette, 5 sur ordinateur (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5`). Chaque tuile (bouton d'au moins 84 px de haut) montre le **nom** de la chambre, une icône et le **libellé texte** de l'état — jamais la couleur seule ; nom accessible « Nom — État ».
  - **Parcours réception en deux clics** : clic sur la tuile (1), puis clic sur le bouton de l'état voulu dans la fenêtre (2). Le changement est appliqué **immédiatement**, sans fenêtre de confirmation supplémentaire : l'opération est réversible et auditée (`room.status_updated`, §18). Cette règle remplace, pour les états de chambre, la mention « confirmation pour les états sensibles » de DESIGN.md §6.1.
  - **Renommage réservé à `rooms.manage`** (DEC-016) : le champ et le bouton de renommage ne sont **pas affichés** pour la réception ; le backend refuse de toute façon `PATCH /api/rooms/{room}` (403).
  - **Rappel DEC-016 dans l'interface** : l'état « Occupée » n'est jamais proposé ; pour une chambre occupée, les trois états manuels sont désactivés avec l'explication « Chambre occupée : l'état sera mis à jour automatiquement au check-out (lot 4). ».
  - **Grille tarifaire du §5.3** consultable depuis l'écran avec le bouton « Tarifs par catégorie » (fenêtre `ModalBase`).
  - **Navigation** : nouvelle section « Hôtel » → « Chambres », visible avec `rooms.view` ; route `/app/chambres` protégée par `RequirePermission` ; aucune entrée morte (DEC-014).
  - **Retours utilisateur** : compteurs par état et légende en tête d'écran, chargement par `Skeleton`, erreur en français avec « Réessayer », succès par toast, accents et apostrophes des noms réels respectés.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §4.1, §4.2, §5.1, §13.3, §14.4 ; complète DEC-014, DEC-015 et DEC-016.

## DEC-018 — Écran des chambres : alignement sur la capture de référence (lot 2)

- **Question :** comment finaliser le rendu de `/app/chambres` pour suivre fidèlement la capture de référence et `_references/hotel-react/src/components/hotel/RoomStatusTile.tsx` ?
- **Décision retenue :**
  - **Tuiles** : `flex flex-col items-start gap-1 rounded-xl border p-3`, bordure 1 px en **teinte 200**, fond en **teinte 50** et texte en **teinte 700** de l'état ; nom en gras (`text-sm font-bold`), libellé d'état en 11 px (opacité 80 %) en dessous ; **icône de 15 px à droite** : lit pour Libre, personnes pour Occupée, étincelles pour À nettoyer, clé pour En maintenance ; hauteur minimale ramenée de 84 px à **64 px** (`min-h-16`, cible tactile), sans espace vide (`justify-between` retiré), ombre au survol (`shadow-theme-md`). *Remplace la règle des 84 px de DEC-017.*
  - **Sections** : en-tête `text-sm font-semibold` précédé de l'icône « couches » (`layers`, `text-brand-500`), sans phrase de description ; tarif de nuit conservé à droite.
  - **Synthèse en tête** : carte unique avec la **légende à gauche** (points de 12 px + libellé) et les **compteurs à droite** (« Libres : 17 · Occupées : 1 · … »).
  - **Couleur « Occupée »** : **bleu** (`info` : bordure `info-200`, fond `info-50`, texte `info-700`, point `info-500`) au lieu du jaune, pour ne pas la confondre avec « À nettoyer » (orange `warning`). Ajout des teintes 200 manquantes aux échelles de statut et du ton `info` au composant `Badge`.
  - **Grille inchangée** : 2 colonnes sur téléphone, 5 sur ordinateur (`grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5`).
  - **Aucun changement de logique** : seuls le rendu, les icônes et les couleurs changent (permissions, appels API et règles DEC-016 inchangés).
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §4.2, §13.3 ; complète DEC-017 et DESIGN.md §6.1.

## DEC-019 — Écran des chambres : couleurs et icônes des états (corrige DEC-018)

- **Question :** quelles couleurs et quelles icônes pour les 4 états des chambres, et comment habiller le bouton de l'état courant dans la fenêtre d'une chambre ?
- **Décision retenue :**
  - **Couleurs (partout : tuiles, légende, badge « État actuel », bouton de l'état courant)** : **Libre = bleu (`info`)**, **Occupée = vert (`success`)**, **À nettoyer = orange (`warning`)**, **En maintenance = rouge (`error`)**. *Remplace, pour les couleurs, l'attribution de DEC-018 (Occupée bleue / Libre verte).*
  - **Icônes** (15 px sur les tuiles, reprises de `_references/hotel-react` — `RoomStatusTile` et `IconBase`) : lit pour **Libre**, personnes pour **Occupée**, **balai** (`broom`) pour **À nettoyer** (remplace les étincelles), **clé à molette** (`wrench`) pour **En maintenance** (remplace la clé de porte `key`, qui prêtait à confusion). Tracés simples 24×24, épaisseur 1,8 : lisibles en 15 px ; `sparkles` est retirée du jeu d'icônes.
  - **Fenêtre d'une chambre** : le bouton de l'état courant prend la **couleur de cet état** (variantes de `Button` `info`, `success`, `warning`, `error` : bordure teinte 500, fond teinte 50, texte teinte 700) au lieu du jaune foncé (`primary`).
  - **Aucun changement de logique** : permissions, appels API et règles DEC-016 inchangés.
- **Validée par :** propriétaire du projet — **Date :** 26/12/2026.
- **Sections concernées :** §4.2, §13.3 ; corrige DEC-018, met à jour DESIGN.md §5.1, §5.5 et §6.1.

## DEC-020 — Thème clair / sombre, en-tête du SPA et règle d'inspiration de la référence (évolutions d'interface après le lot 2)

- **Question :** comment ajouter un thème sombre et aligner l'en-tête sur la référence `hotel-react`, sans reprendre ses stores, ses données ni sa logique, tout en gardant nos couleurs ?
- **Décision retenue :**
  - **Mode sombre** (remplace le « thème clair uniquement » de DEC-011 et DESIGN.md §3) : bouton **soleil / lune** dans l'en-tête, à droite avant le menu utilisateur ; **choix mémorisé** dans le navigateur (`localStorage`, clé `mon-hotel-theme`) ; thème **clair par défaut**. La classe `dark` est posée sur `<html>` ; les jetons sombres sont déclarés dans `frontend/src/styles/app.css` (surcharges hors couche des variables `@theme` + variante Tailwind `dark` en classe) : `fond #101828`, `surface #1a2231`, `bordure #1f2937`, `texte #d0d5dd`, `titre #f9fafb`, texte atténué `#98a2b3`, `primaire` conservé (`#7e5a05`, survol `#9c7108`), teintes d'état 50/100/200 assombries et textes 700 éclaircis, `gray-900` noir pour les overlays, ombres renforcées. Aucun composant n'est dupliqué : les jetons sémantiques suffisent, quelques cas littéraux utilisent la variante `dark:`.
  - **En-tête** aligné sur la référence : barre collante, boutons menu et titre d'écran à gauche ; à droite le bouton de thème rond (40 px, bordé) puis le menu utilisateur (nom, rôle, avatar à initiales, chevron). **Sans** « View site », **sans** sélecteur de langue, **sans** notifications ; **pas de recherche globale** (aucune fonctionnalité correspondante : pas d'élément factice, §4.2).
  - **Règle de travail frontend** : pour tout écran, ouvrir et lire `_references/hotel-react` avant de créer l'écran, s'inspirer de sa structure sans reprendre ses stores, ses données ni sa logique, et conserver nos couleurs — consignée dans `.clinerules/projet.md`.
  - **Portée de cette étape :** appliquée à tous les écrans existants (jetons sombres + ajustements littéraux : erreurs `dark:text-error-700`, lien d'accueil `dark:text-brand-300`, fond de connexion `via-surface`, survol du bouton danger `dark:hover:bg-error-500`). Les refontes « Clients en cartes » et « Mon profil » seront traitées dans une étape ultérieure.
- **Validée par :** propriétaire du projet — **Date :** 27/12/2026 (après clôture et étiquetage `lot-2`).
- **Sections concernées :** §4.1, §4.2, §13.3 ; remplace « thème clair uniquement » (DEC-011, DESIGN.md §3) et met à jour DESIGN.md §4.1, §5.5 et §8.

## DEC-021 — Lot 3 : clients, réservations, disponibilité et « Mon profil » (réponses du propriétaire)

- **Contexte :** réponses du propriétaire du projet (27/12/2026) aux questions bloquantes du plan du lot 3 (§5.4, §5.5, §24 Q04/Q05/Q06), complétées par les règles demandées (maintenance, montant estimé, nom officiel).
- **Réponses validées :**
  1. **Une réservation = une chambre** (`reservations.room_id`) ; plusieurs chambres = plusieurs réservations. **Q04 est close.**
  2. **Statuts** : `confirmee` dès la création (elle bloque la chambre immédiatement), `arrivee` (posé au lot 4), `annulee`, `non_presentee` ; pas de statut « en attente ».
  3. **Annulation (Q05) et non-présentation (Q06)** : annulation possible **sans frais**, à tout moment avant l'arrivée, par les porteurs de `reservations.manage` (admin, gérant, réception), motif facultatif, ligne conservée avec auteur, date et motif (H06, aucune suppression) ; **non-présentation marquée à la main** par la réception (aucune automatisation). **Q05 et Q06 sont closes.**
  4. **Modification** (client, chambre, dates/heures, notes) autorisée tant que la réservation est `confirmee`, avec **re-contrôle de disponibilité** et audit.
  5. **Date et heure obligatoires** ; pour la **Nuit**, le SPA proposera **22h → 12h le lendemain** (heures modifiables pour les réservations de quelques heures). L'arrivée ne peut pas être dans le passé et le départ doit être strictement postérieur à l'arrivée.
  6. **Montant estimé indicatif** : calculé **uniquement pour la formule Nuit** (arrivée 22:00, départ 12:00 à partir du lendemain) = tarif Nuit de la catégorie × nombre de nuits ; sinon `estimated_amount` reste nul et l'écran affichera « à calculer » (le moteur tarifaire du lot 4 remplacera cette règle).
  7. **Fiche client** : nom (`last_name`) et téléphone obligatoires ; prénom, e-mail, adresse, pièce d'identité (type et numéro) et notes facultatifs ; pas d'unicité sur nom/téléphone ; **aucun client fictif** n'est créé par les seeders.
  8. **Permissions** : aucune nouvelle permission — `clients.manage` et `reservations.manage` (admin, gérant, réception), plus `rooms.view` (matrice §2.3).
- **Règles complémentaires :**
  - **Maintenance** : une chambre `en_maintenance` ne peut pas être réservée pour une **arrivée le jour même** (422) ; pour une **date future**, la réservation est acceptée avec un **avertissement** (`warnings` renvoyé par l'API, à afficher dans l'écran).
  - **Disponibilité** : chambres actives sans réservation bloquante (`confirmee`, `arrivee`) dont la période chevauche `[arrivée, départ[` ; un départ peut coïncider avec l'arrivée suivante ; les séjours seront intégrés au calcul au lot 4.
  - **Référence** : `RES-AAAA-NNNN` (année de création, séquence), unique.
  - **« Mon profil » (API)** : `PATCH /api/profile` permet à tout utilisateur connecté de modifier son **e-mail** et son **téléphone** (colonne `users.phone` ajoutée) ; **nom et rôles en lecture seule** (refusés en 422 s'ils sont envoyés) ; audit `user.profile_updated`.
  - **Nom officiel** : « KLAMMAN Hôtel » (correction d'orthographe partout, voir DEC-006 ; **Q19 close**).
  - **Audits** : `client.created`, `client.updated`, `reservation.created`, `reservation.updated`, `reservation.cancelled`, `reservation.no_show`, `user.profile_updated`.
- **Validée par :** propriétaire du projet — **Date :** 27/12/2026.
- **Sections concernées :** §2.3, §5.4, §5.5, §13.1, §15.2, §15.3, §18, §24 (Q04, Q05, Q06, Q19).

## DEC-022 — Frontend du lot 3 : clients en cartes, réservations et « Mon profil » (design de la référence)

- **Question :** comment présenter les écrans clients, réservations et « Mon profil » en s'inspirant de `_references/hotel-react` (clair/sombre, téléphone et tablette), avec nos couleurs et sans reprendre sa logique ?
- **Décision retenue :**
  - **Clients (`/app/clients`, `clients.manage`)** : cartes inspirées de `GuestCard` — avatar à initiales (56 px), **nom**, **téléphone**, **nombre de réservations**, chevron ; grille `grid gap-4 sm:grid-cols-2 xl:grid-cols-3` ; **sans niveaux Gold/Silver** ni e-mail sur la carte ; recherche (nom, téléphone) et pagination ; clic → fiche client (fenêtre : coordonnées, notes, historique des réservations) avec « Modifier » ; bouton « Nouveau client » (formulaire : nom et téléphone obligatoires, reste facultatif).
  - **Réservations (`/app/reservations`, `reservations.manage`)** : liste filtrable (recherche référence/client/téléphone, statut, période du/au) avec colonnes référence, client, chambre, période, montant estimé (« À calculer » si nul), statut en badge (`confirmee` bleu `info`, `arrivee` vert `success`, `annulee` gris, `non_presentee` orange `warning`) et actions sur les réservations confirmées : **Modifier**, **Annuler** (fenêtre de confirmation avec motif facultatif), **Non présentée** (`ConfirmDialog`).
  - **Formulaire de réservation** : client choisi dans une liste recherchable, **créable sans quitter le formulaire** (groupe « Nouveau client » : nom, prénom, téléphone, e-mail → création et sélection automatiques) ; dates et heures obligatoires ; **bouton « Nuit »** qui remplit l'arrivée à 22:00 le jour choisi (ou aujourd'hui) et le départ à 12:00 le lendemain, heures modifiables ; **seules les chambres disponibles** sur la période sont proposées (appel `availability`), avertissement de maintenance affiché, chambre actuelle conservée en modification ; **montant estimé** affiché uniquement pour la formule Nuit (tarif × nuits), sinon « À calculer » ; les avertissements renvoyés par l'API sont affichés en notification.
  - **« Mon profil » (`/app/profil`)** : remplace `/app/mot-de-passe` (redirection conservée) ; inspiré de la page de paramètres de la référence : avatar, nom et rôle **en lecture seule**, **e-mail et téléphone modifiables** (`PATCH /api/profile`, mise à jour immédiate de la session), **changement du mot de passe** dans le même écran ; toujours imposé à la première connexion.
  - **Horaires métier** : les champs date-heure manipulent les heures du fuseau métier (Africa/Abidjan = UTC) et envoient des horodatages ISO explicites (`+00:00`), indépendamment du fuseau du poste.
  - **Navigation** : section « Hôtel » → Chambres, Réservations, Clients (selon permissions) ; menu utilisateur → « Mon profil » ; raccourcis d'accueil mis à jour.
  - **Aucune nouvelle permission** ; tous les contrôles restent côté Laravel.
- **Validée par :** propriétaire du projet — **Date :** 27/12/2026.
- **Sections concernées :** §4.1, §4.2, §5.4, §5.5, §5.6, §13.3, §14.4 ; complète DEC-014, DEC-020 et DEC-021.

## DEC-023 — Barres de défilement discrètes, tableaux sans défilement horizontal et actions regroupées (ergonomie, 27/12/2026)

- **Question :** comment rendre les barres de défilement plus discrètes sans bloquer le défilement, supprimer le défilement horizontal des tableaux Utilisateurs et Réservations sur ordinateur, et garder les actions accessibles sur téléphone ?
- **Décision retenue :**
  - **Barres de défilement** (inspirées de `_references/hotel-react`, `frontend/src/styles/app.css`) : fines (**6 px**), pouce arrondi, piste et coin transparents, **aucune flèche** (`::-webkit-scrollbar-button` masqué) ; couleurs du thème via les jetons `--color-scrollbar` / `--color-scrollbar-survol` : `#d0d5dd` / `#98a2b3` en clair, `#344054` / `#475467` en sombre. Repli Firefox : `scrollbar-width: thin` et `scrollbar-color`. Le défilement reste natif et n'est **jamais masqué** (pas de `display: none` ni de `scrollbar-width: none`) ; les règles s'appliquent à tous les conteneurs (page, barre latérale, fenêtres, tableaux).
  - **Menu d'actions « … »** (`ActionMenu`) : bouton 44×44 px avec `aria-label` et infobulle (`title`), menu rendu dans un portail pour ne pas être rogné par les tableaux défilants ; entrées avec icône et libellé texte (`role="menuitem"`), fermeture au clic extérieur, par Échap (focus rendu au bouton) ou après le choix ; navigation par flèches Haut/Bas et Début/Fin ; action sensible en `error-600`.
  - **Tableau Utilisateurs** : colonnes **Compte** (nom, identifiant, e-mail masqué sous `sm`), **Rôles** (masqués sous `md`), **État**, **Actions** ; les actions (Modifier, Réinitialiser le mot de passe, Désactiver ou Réactiver le compte) sont regroupées dans le menu « … » ; plus de largeur minimale forcée (`minWidth={null}`) → aucun défilement horizontal sur ordinateur, et le tableau tient sur un écran de téléphone (375 px).
  - **Tableau Réservations** : période affichée en deux lignes compactes (jour/mois + heure ; dates complètes en infobulle et libellés « Arrivée » / « Départ » pour les lecteurs d'écran) ; colonnes **Chambre**, **Montant estimé** et téléphone du client affichés à partir de `xl` (1280 px) ; actions **Modifier**, **Annuler la réservation** et **Marquer non présentée** regroupées dans le menu « … » sur les réservations confirmées ; aucun défilement horizontal à 1024 px et 1280 px.
  - **Téléphone** : la colonne **Actions** est collante à droite (`stickyRight`, fond `surface`, bordure gauche subtile) dans les deux tableaux : elle reste visible et cliquable même si le tableau des réservations défile horizontalement.
  - **Ajouts** : icônes `more-horizontal`, `ban`, `user-x` ; formateur `formatShortDayTimeFr` (`28/12 22:00`).
  - **Aucun changement de logique** : permissions, appels API, fenêtres de confirmation et textes des actions inchangés.
- **Validée par :** propriétaire du projet — **Date :** 27/12/2026.
- **Sections concernées :** §4.1, §5.1, §5.3, §5.5, §6.3, §7, §7.2, §13.3 ; complète DEC-020 et DEC-022.

---

## Questions encore ouvertes

Elles restent listées au §24 du cahier des charges (Q01 à Q27) et ne doivent pas être tranchées par hypothèse. Les décisions ci-dessus ne les modifient pas, à l'exception des points explicitement corrigés par DEC-009 (§7.2 et §2.3).

Question ouverte hors §24, apparue à l'étape E3 et **close à l'étape E5** : le choix des styles du SPA (Tailwind CSS ou CSS natif) est tranché par la décision **DEC-010** en faveur de Tailwind CSS 4, installé et utilisé par le socle.

Précisions apportées par les décisions du lot 1 : **Q15** (nombre de comptes réels et d'employés) reste ouverte — les comptes de démonstration de DEC-012 sont fictifs, locaux et sans valeur d'exploitation ; **Q19** (nom officiel) est **close par DEC-006** (précision du 27/12/2026) — le nom officiel est « KLAMMAN Hôtel ».

Précisions apportées par le lot 3 (DEC-021) : **Q04** (réservation multi-chambres — une réservation = une chambre), **Q05** (annulation sans frais avant l'arrivée, motif facultatif) et **Q06** (non-présentation marquée à la main) sont **closes**. Q02, Q03, Q20 et Q21 restent ouvertes (plages « Repos »/« Nuit », dépassement au-delà de 24h).

Précision apportée par le lot 2 : **Q01** (numéros et catégories des 20 chambres) est **close par DEC-015** — les chambres portent des noms réels uniques répartis en deux catégories de 10. Q02, Q03 et Q20 restent ouvertes (plages « Repos » et « Nuit », dépassement au-delà de 24h).

