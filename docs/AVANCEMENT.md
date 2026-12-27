# Avancement — Mon Hôtel

Journal d'avancement du projet, tenu à chaque étape (§23.2 du cahier des charges). Référence fonctionnelle : [cahier des charges V1.2](Cahier_des_charges_Hotel_V1_2.md). Décisions : [DECISIONS.md](DECISIONS.md).

## Lot 0 — Initialisation du socle : **terminé le 26/12/2026**

| Étape | Contenu | Statut | Commit |
| --- | --- | --- | --- |
| E0 | Poste de travail : MySQL, PHP 8.3, SSH GitHub | Fait | — |
| E1 | Dépôt Git : `.gitignore`, `.gitattributes`, README, premier commit | Fait | `a65f61e` |
| E2 | Backend Laravel 13, Sanctum, CORS, MySQL, tests de santé | Fait | `cc5d5cb` |
| E3 | Frontend React 19 + Vite 8 + TypeScript | Fait | `8d9302e` |
| E4 | Liaison API ↔ SPA : proxy Vite, client HTTP, tests de fumée | Fait | `8d9302e` |
| E5 | Qualité et tests : Tailwind CSS (DEC-010), ESLint/Prettier/Vitest, Pint/PHPStan/PHPUnit, script `npm run check` | Fait | commit de clôture du lot 0 |
| E6 | Documentation de socle : `ARCHITECTURE`, `API`, `MODELE_DONNEES`, `DEPLOIEMENT`, `RECETTE`, `AVANCEMENT` | Fait | commit de clôture du lot 0 |
| E8 | Démonstration de fin de lot : scénarios LOT0-01 à LOT0-14 | Fait (voir [`RECETTE.md`](RECETTE.md)) | commit de clôture du lot 0 |

Le tag Git `lot-0` prévu par DEC-007 a été créé et poussé le 26/12/2026 sur le commit de clôture `d013daf`, après vérification que tous les tests, le lint, l'analyse et le build passent.

## Résultats des vérifications au 27/12/2026 (lot 3 terminé)

| Vérification | Résultat |
| --- | --- |
| Tests backend (`php artisan test`) | **94 tests réussis, 785 assertions** (7 lot 0 + 45 lot 1 + 17 lot 2 + 25 lot 3) |
| Style backend (Pint) | conforme |
| Analyse backend (PHPStan niveau 5) | 0 erreur |
| Format frontend (Prettier) | conforme |
| Lint frontend (ESLint 10) | 0 erreur |
| Tests frontend (Vitest + RTL) | **57 tests réussis (16 fichiers)** (14 nouveaux au lot 3 ; 2 tests « Mon mot de passe » remplacés par 4 tests « Mon profil ») |
| Build frontend (`tsc -b` + `vite build`) | OK, 165 modules (police Outfit locale incluse) |
| Démonstration de fin de lot 0 | 7 scénarios conformes (dont 1 vérification visuelle à confirmer) |
| Démonstration backend lot 1 | 10 scénarios conformes (L1-01 à L1-10), voir [`RECETTE.md`](RECETTE.md) §5 |
| Démonstration backend lot 2 | 8 scénarios conformes (L2-01 à L2-08), voir [`RECETTE.md`](RECETTE.md) §7 |
| Démonstration frontend lot 1 | 8 scénarios d'intégration conformes (L1-15 à L1-22), voir [`RECETTE.md`](RECETTE.md) §6 |
| Démonstration frontend lot 2 | 8 scénarios conformes (L2-09 à L2-16), voir [`RECETTE.md`](RECETTE.md) §7 |
| Démonstration interface après lot 2 (DEC-020) | 3 scénarios conformes (L2-17 à L2-19), voir [`RECETTE.md`](RECETTE.md) §7.2 — thème et en-tête validés par le propriétaire |
| Démonstration backend lot 3 | 11 scénarios conformes (L3-01 à L3-11), voir [`RECETTE.md`](RECETTE.md) §8 |
| Démonstration frontend lot 3 | 10 scénarios conformes (L3-12 à L3-21), voir [`RECETTE.md`](RECETTE.md) §9 |

## Décisions prises

| Réf. | Décision | Date |
| --- | --- | --- |
| DEC-001 | TypeScript pour le frontend | 26/12/2026 |
| DEC-002 | PHP 8.3 et MySQL 8.4 de Laragon | 26/12/2026 |
| DEC-003 | Node 26 (repli Node 22) | 26/12/2026 |
| DEC-004 | Monorepo `backend/` + `frontend/` + `docs/` | 26/12/2026 |
| DEC-005 | Sanctum dès le lot 0 + proxy Vite | 26/12/2026 |
| DEC-006 | Nom affiché « KLAMMAN Hôtel » (officiel depuis le 27/12/2026, Q19 close) | 26/12/2026 |
| DEC-007 | Organisation Git (tag `lot-0` à la clôture) | 26/12/2026 |
| DEC-008 | Périmètre du lot 0 | 26/12/2026 |
| DEC-009 | Bar : aucune imputation sur chambre | 26/12/2026 |
| DEC-010 | Tailwind CSS 4 pour les styles du SPA | 26/12/2026 |
| DEC-011 | Identité visuelle : palette jaune foncé + gris froid, icône provisoire, thème clair, Outfit locale | 26/12/2026 |
| DEC-012 | Comptes et authentification : identifiant court, 6 rôles fixes, permissions par rôle, gestion par l'admin | 26/12/2026 |
| DEC-013 | Journal d'audit du lot 1 : comptes, rôles/permissions, connexions (succès et échecs), sans secret | 26/12/2026 |
| DEC-014 | Frontend du lot 1 : routes `/connexion` + `/app/...`, 7 écrans, aucune bibliothèque lourde | 26/12/2026 |
| DEC-015 | Chambres réelles du lot 2 : noms uniques (2 catégories de 10), 4 états, tarifs §5.3 — Q01 close | 26/12/2026 |
| DEC-016 | Droits sur les chambres (`rooms.manage`, `rooms.status`) et règle de l'état « Occupée » | 26/12/2026 |
| DEC-017 | Écran des chambres : ergonomie mobile et parcours réception (deux clics, renommage masqué sans `rooms.manage`) | 26/12/2026 |
| DEC-018 | Écran des chambres : alignement sur la capture de référence (tuiles 200/50/700 min 64 px, icônes 15 px, en-têtes, synthèse, « Occupée » en bleu) | 26/12/2026 |
| DEC-019 | Écran des chambres : couleurs et icônes des états (Libre bleu, Occupée vert, balai, clé à molette, bouton d'état courant coloré) — corrige DEC-018 | 26/12/2026 |
| DEC-020 | Thème clair / sombre mémorisé (soleil/lune), en-tête aligné sur la référence, règle d'inspiration frontend dans `.clinerules/projet.md` | 27/12/2026 |
| DEC-021 | Lot 3 : clients, réservations (une chambre, statuts, annulation sans frais, non-présentation manuelle, Nuit 22h→12h, montant estimé Nuit), disponibilité/maintenance, API « Mon profil », Q04/Q05/Q06/Q19 closes | 27/12/2026 |
| DEC-022 | Frontend du lot 3 : clients en cartes, réservations (filtres, Nuit, chambres disponibles, client inline, annulation/non-présentation), « Mon profil » (`/app/profil`) | 27/12/2026 |
| DEC-023 | Barres de défilement fines et discrètes (clair/sombre), tableaux Utilisateurs et Réservations sans défilement horizontal sur ordinateur (actions dans un menu « … », colonne d'actions collante sur téléphone) | 27/12/2026 |

## Questions ouvertes

Aucune question du §24 (Q01 à Q27) n'a été tranchée pendant le lot 0 ; elles restent ouvertes et ne doivent pas être résolues par hypothèse. La question sur Tailwind CSS, apparue à l'étape E3, est close par DEC-010.

Questions utiles pour la suite : **Q15** (nombre de comptes utilisateurs et employés concernés), **Q09** (modes de paiement). **Q01 est close par DEC-015** (noms réels des 20 chambres, lot 2) ; **Q19 est close par DEC-006** (nom officiel « KLAMMAN Hôtel », 27/12/2026) ; **Q04, Q05 et Q06 sont closes par DEC-021** (une réservation = une chambre ; annulation sans frais avant l'arrivée ; non-présentation marquée à la main). Q02, Q03, Q20 et Q21 restent ouvertes (lot 4).

## Lot 1 — Comptes, rôles, permissions, audit : **terminé le 26/12/2026**

- Périmètre (§20) : comptes, rôles, permissions, journal d'audit.
- Condition de fin : « Accès contrôlés et actions tracées ».
- **Cadrage : terminé** le 26/12/2026 — réponses du propriétaire tracées dans DEC-011 à DEC-014.
- **Design : validé** le 26/12/2026 par le propriétaire du projet (palette jaune foncé + gris froid, composants, noms des rôles, écran `/app/systeme` réservé à l'admin, ordre de la barre latérale) — voir [`DESIGN.md`](DESIGN.md).
- **Backend : terminé** le 26/12/2026 :
  - migrations : `users` (identifiant court, `is_active`, `must_change_password`, e-mail facultatif), `roles`, `permissions`, `role_permission`, `user_role`, `audit_logs` ;
  - modèles, services (`AuditService`, `UserAccountService`, `RolePermissionService`), Gate par permissions granulaires, middlewares `account.active`, `password.changed`, `AssignRequestId` ;
  - API : `/api/login`, `/api/logout`, `/api/me`, `/api/password`, `/api/users` (+ activation, désactivation, réinitialisation), `/api/roles`, `/api/permissions`, `/api/roles/{role}/permissions`, `/api/audit-logs` — contrats dans [`API.md`](API.md) ;
  - seeders : 6 rôles fixes, 17 permissions (matrice §2.3, DEC-009), comptes de démonstration locaux lus dans `backend/.env` (jamais versionnés) ;
  - sécurité : 5 tentatives par minute, mot de passe 10 caractères + changement obligatoire, sessions révoquées, garde-fous dernier administrateur, audit en lecture seule sans secret, garde-fou DEC-009 sur les permissions du rôle bar ;
  - tests : 45 tests du lot 1 (52 au total, 373 assertions), Pint et PHPStan au vert, démonstration L1-01 à L1-10 conforme ([`RECETTE.md`](RECETTE.md) §5).
- **Frontend : terminé** le 26/12/2026 :
  - jetons Tailwind complets (échelles `brand`, `gray`, statuts, alias sémantiques, ombres) et police Outfit auto-hébergée (`src/assets/fonts`) ;
  - composants `components/ui` : `IconBase`, `Button`, `IconButton`, `Field`, `Input`, `PasswordInput`, `Select`, `Checkbox`, `Card`, `Badge`, `Avatar`, `PageHeader`, `FormError`, `Skeleton`, `EmptyState`, `ModalBase`, `ConfirmDialog`, `DataTable`, `Pagination`, `ToastProvider` ;
  - gabarit `AppLayout` (barre latérale 280/90 px, menu utilisateur, déconnexion), `AuthShell` (connexion) ;
  - services API : `client` (CSRF `X-XSRF-TOKEN`, erreurs de champ typées), `auth`, `users`, `roles`, `audit`, `health` ;
  - session et gardes : `AuthProvider`, `RequireAuth` (redirection connexion, mot de passe temporaire imposé), `RequirePermission`, `RequireAdmin` ;
  - écrans : `/connexion`, `/app` (accueil), `/app/utilisateurs` (liste, recherche, création/édition, activation/désactivation avec confirmation, réinitialisation), `/app/roles` (matrice à cocher avec cases verrouillées), `/app/audit` (filtres action/période/utilisateur, détail en fenêtre), `/app/mot-de-passe`, `/app/systeme` (admin) ;
  - tests : 35 tests Vitest/RTL (11 fichiers) dont tests d'intégration des 7 écrans et des gardes ; Prettier, ESLint et build au vert.
- Prérequis restants : Q15 pour les comptes réels (les comptes de démonstration sont fictifs et locaux, voir DEC-012).

## Lot 2 — Chambres, états, paramètres : **terminé le 26/12/2026 (backend et frontend)**

- Périmètre (§20) : chambres, états, paramètres. Condition de fin : « Les 20 chambres sont consultables » — atteinte.
- **Données réelles (DEC-015)** : noms uniques (2 catégories de 10 : « En bas » / « En haut »), 4 états (Libre, Occupée, À nettoyer, En maintenance), tarifs du §5.3 par catégorie. **Q01 est close.**
- **Droits et règles d'état (DEC-016)** : `rooms.view` (admin, gérant, réception) ; `rooms.manage` (admin, gérant) ; `rooms.status` (admin, gérant, réception) ; l'état « Occupée » n'est jamais choisi à la main et une chambre occupée ne change pas d'état manuellement (422).
- **Ergonomie de l'écran (DEC-017, DEC-018, DEC-019)** : tuiles tactiles alignées sur la référence (bordure 1 px teinte 200, fond teinte 50, texte teinte 700, nom en gras, icône 15 px, min 64 px) en 2 à 5 colonnes selon l'écran ; en-têtes de section avec icône « couches » ; synthèse avec légende à gauche et compteurs à droite ; couleurs et icônes DEC-019 (Libre bleu `info` + lit, Occupée vert `success` + personnes, À nettoyer orange `warning` + balai, En maintenance rouge `error` + clé à molette), bouton de l'état courant coloré dans la fenêtre ; réception : changement d'état en deux clics (tuile puis bouton d'état), appliqué immédiatement sans confirmation supplémentaire ; renommage masqué sans `rooms.manage` ; « Occupée » jamais proposé, options désactivées pour une chambre occupée avec explication.
- **Backend : terminé** le 26/12/2026 :
  - migration `room_categories`, `rooms` (`name` unique, `floor_or_area`, `operational_status`, `is_active`, `description`), `room_rates` ;
  - énumération `RoomOperationalStatus` (4 états, libellés français), modèles `RoomCategory`, `Room`, `RoomRate` ;
  - seeders : `RoomCategoriesSeeder` (2 catégories + 12 tarifs §5.3), `RoomsSeeder` (20 chambres réelles, `firstOrCreate` idempotent) ; catalogue des permissions porté à 19 (ajout `rooms.manage`, `rooms.status`) ;
  - API : `GET /api/rooms`, `GET /api/room-categories` (`rooms.view`), `PATCH /api/rooms/{room}` (`rooms.manage`), `POST /api/rooms/{room}/status` (`rooms.status`) ; audit `room.updated` et `room.status_updated` ;
  - garde-fous : unicité du nom (422 en français), état « Occupée » non manuel (422), chambre occupée non modifiable manuellement (422), même état = sans effet ni audit ;
  - tests : 17 nouveaux tests (69 au total, 498 assertions), Pint et PHPStan au vert, démonstration L2-01 à L2-08 conforme ([`RECETTE.md`](RECETTE.md) §7).
- **Frontend : terminé** le 26/12/2026 :
  - service `src/services/api/rooms.ts` (`listRooms`, `listRoomCategories`, `updateRoom`, `changeRoomStatus`) et formateur `src/utils/currency.ts` (`formatFcfa`) ;
  - écran `/app/chambres` (`src/features/rooms/`) : synthèse par état (compteurs + légende), sections « En bas » et « En haut » avec tarif de nuit, tuiles `RoomStatusTile` (nom, icône et libellé d'état), fenêtre de détail `RoomDetailModal` (état en un clic, renommage réservé à `rooms.manage`, règles DEC-016), fenêtre `RoomRatesModal` (grille §5.3) ;
  - navigation « Hôtel → Chambres » (si `rooms.view`), titre d'en-tête, raccourci sur l'accueil, libellés français des actions d'audit `room.updated` et `room.status_updated` ;
  - tests : 7 nouveaux tests Vitest/RTL (42 au total, 12 fichiers), Prettier, ESLint et build (149 modules) au vert, démonstration L2-09 à L2-16 conforme ([`RECETTE.md`](RECETTE.md) §7).
- **Hors périmètre du lot 2** : réservations (lot 3), moteur tarifaire et bascule automatique (lot 4), disponibilité calculée à partir des séjours (lots 3–4), plages horaires « Repos »/« Nuit » (Q02, Q03 toujours ouvertes).

## Évolutions d'interface après la validation du lot 2 (en cours)

Demandes du propriétaire (27/12/2026), sans nouvelle fonctionnalité métier, tracées par **DEC-020** après création du tag `lot-2`.

- **Fait — points 1 et 2 (DEC-020)** :
  - thème **clair / sombre** : bouton soleil/lune dans l'en-tête, choix mémorisé (`localStorage`, clé `mon-hotel-theme`, clair par défaut) ; classe `dark` sur `<html>` ; jetons sombres dans `frontend/src/styles/app.css` (surcharges `.dark` + variante `dark:` en classe), appliqués à tous les écrans existants ;
  - **en-tête** aligné sur la référence : titre d'écran à gauche, bouton de thème rond et menu utilisateur à droite ; sans « View site », langue ni notifications ; pas de recherche globale ;
  - règle « s'inspirer de `_references/hotel-react` sans reprendre stores, données ni logique, garder nos couleurs » ajoutée dans `.clinerules/projet.md` ;
  - tests : 3 nouveaux tests Vitest/RTL (45 au total, 13 fichiers), Prettier, ESLint et build (152 modules) au vert, démonstration L2-17 à L2-20 conforme ([`RECETTE.md`](RECETTE.md) §7.2).
- **Terminé (DEC-022)** : clients en cartes (initiales, nom, téléphone, nombre de réservations, recherche, pagination, sans niveaux Gold/Silver) et « Mon mot de passe » devenu « Mon profil » (`/app/profil` : e-mail et téléphone modifiables, nom et rôle en lecture seule, changement du mot de passe). **Thème et en-tête validés par le propriétaire le 27/12/2026.**

## Lot 3 — Clients et réservations : **terminé le 27/12/2026 (backend et frontend)**

- Périmètre (§20) : « Clients et réservations ». Condition de fin : « Disponibilité, création et annulation testées » — atteinte côté backend (scénarios H02 et H06 couverts par les tests).
- **Décisions (DEC-021)** : une réservation = une chambre ; statuts `confirmee`, `arrivee` (lot 4), `annulee`, `non_presentee` ; annulation sans frais avant l'arrivée (ligne conservée, motif facultatif) ; non-présentation marquée à la main ; modification avec re-contrôle de disponibilité ; date et heure obligatoires (Nuit proposée 22h → 12h le lendemain) ; montant estimé indicatif calculé uniquement pour la Nuit (tarif × nuits), sinon « à calculer » ; fiche client nom + téléphone obligatoires, reste facultatif ; aucune nouvelle permission (`clients.manage`, `reservations.manage`) ; aucun client fictif seedé ; chambre en maintenance : refus le jour même, avertissement pour une date future ; **Q04, Q05, Q06 et Q19 closes** ; nom officiel « KLAMMAN Hôtel » (DEC-006, corrigé partout).
- **Backend : terminé** le 27/12/2026 :
  - migrations : `users.phone`, `clients`, `reservations` (référence unique, statut, montant estimé, annulation, index) ;
  - énumération `ReservationStatus`, modèles `Client` et `Reservation` (+ relation `Room::reservations`) ;
  - services : `AvailabilityService` (chevauchement `[arrivée, départ[`, maintenance jour même/future, disponibilité des chambres actives), `ReservationService` (création avec référence `RES-AAAA-NNNN`, montant Nuit, modification, annulation, non-présentation), `ClientService` (création/modification auditées) ;
  - API : `/api/clients` (liste, recherche, création, fiche + historique, modification), `/api/reservations` (liste filtrable, création, détail, modification, annulation, non-présentation), `/api/availability`, `PATCH /api/profile` (e-mail et téléphone modifiables, nom et rôles en lecture seule) ; `phone` exposé dans `/api/me` ;
  - audits : `client.created`, `client.updated`, `reservation.created`, `reservation.updated`, `reservation.cancelled`, `reservation.no_show`, `user.profile_updated` ;
  - tests : 25 nouveaux tests (94 au total, 785 assertions) — `ClientsApiTest`, `ReservationsApiTest`, `ReservationAvailabilityApiTest`, `ProfileApiTest` ; Pint et PHPStan au vert ; base de développement migrée (0 client, 0 réservation) ;
  - démonstration L3-01 à L3-11 conforme ([`RECETTE.md`](RECETTE.md) §8).
- **Frontend : terminé** le 27/12/2026 (DEC-022) :
  - services `src/services/api/clients.ts` et `reservations.ts`, session complétée (`phone`, `updateProfile`), libellés d'audit du lot 3, helpers de dates métier (fuseau Africa/Abidjan), icônes `phone`, `mail`, `calendar`, `Avatar` `lg`, `Textarea` ;
  - écran `/app/clients` : cartes (initiales, nom, téléphone, nombre de réservations), recherche, pagination, fiche client avec historique, création/modification ;
  - écran `/app/reservations` : liste filtrable (recherche, statut, période), création/modification (bouton « Nuit » 22h → 12h le lendemain, seules les chambres disponibles proposées, avertissement maintenance, client créable dans le formulaire, montant estimé Nuit ou « À calculer »), annulation avec confirmation et motif facultatif, non-présentation confirmée ;
  - écran `/app/profil` (remplace `/app/mot-de-passe`, redirection conservée) : nom et rôle en lecture seule, e-mail et téléphone modifiables, changement du mot de passe ;
  - navigation : « Hôtel » → Chambres, Réservations, Clients ; menu utilisateur → « Mon profil » ; raccourcis d'accueil ;
  - tests : 14 nouveaux tests Vitest/RTL (57 au total, 16 fichiers), Prettier, ESLint et build (165 modules) au vert, démonstration L3-12 à L3-21 conforme ([`RECETTE.md`](RECETTE.md) §9).
- **Hors périmètre du lot 3** : séjours, check-in/check-out et moteur tarifaire (lot 4), factures et paiements (lot 5), extension de la disponibilité aux séjours (lot 4).

## Évolutions d'interface après le lot 3 (27/12/2026, DEC-023)

Demandes du propriétaire, sans nouvelle fonctionnalité métier :

- **Barres de défilement** (`frontend/src/styles/app.css`) : 6 px, pouce arrondi, piste et coin transparents, aucune flèche ; jetons `--color-scrollbar` / `--color-scrollbar-survol` (`#d0d5dd` / `#98a2b3` en clair, `#344054` / `#475467` en sombre) ; repli Firefox `scrollbar-width: thin` + `scrollbar-color` ; le défilement reste natif (aucun conteneur masqué). Vérifié sur le CSS compilé et par capture Chrome headless (clair et sombre).
- **Actions regroupées** : composant `ActionMenu` (bouton « … » 44×44 px avec infobulle, menu en portail, clavier et clic extérieur) ; `DataTable` accepte `minWidth` (`null` pour s'adapter) et une colonne d'actions collante à droite (`stickyRight`) ; icônes `more-horizontal`, `ban`, `user-x` ; formateur `formatShortDayTimeFr`.
- **Tableau Utilisateurs** : colonne Compte (nom, identifiant, e-mail masqué sous `sm`), Rôles masqués sous `md`, actions Modifier / Réinitialiser le mot de passe / Désactiver ou Réactiver dans le menu « … » ; aucun défilement horizontal mesuré à 1024 px et 1280 px, tableau complet à 375 px.
- **Tableau Réservations** : période compacte (jour/mois + heure, dates complètes en infobulle), colonnes Chambre / Montant estimé / téléphone à partir de `xl`, actions Modifier / Annuler la réservation / Marquer non présentée dans le menu « … » ; aucun défilement horizontal mesuré à 1024 px et 1280 px ; sur téléphone (375 px), le tableau défile horizontalement mais la colonne Actions reste collante et visible.
- **Tests** : 3 nouveaux tests `ActionMenu` et 2 tests `formatShortDayTimeFr` (62 tests au total, 17 fichiers) ; tests Utilisateurs, Réservations et formulaire de réservation adaptés au menu ; Prettier, ESLint et build (166 modules) au vert ; démonstration L3-22 à L3-25 conforme ([`RECETTE.md`](RECETTE.md) §10).

## Tag `lot-0` (créé)

```powershell
Set-Location C:\laragon\www\mon-hotel
git tag -a lot-0 d013daf -m "Lot 0 - socle technique (E0 a E8)"
git push origin lot-0
```

Exécuté le 26/12/2026 après vérification : frontend 16 tests + build, backend 7 tests / 26 assertions, Pint et PHPStan sans erreur.

## Tag `lot-2` (créé)

```powershell
Set-Location C:\laragon\www\mon-hotel
git tag -a lot-2 a18ccaf -m "Lot 2 - chambres, etats, parametres"
git push origin lot-2
```

Exécuté le 27/12/2026 après validation du lot 2 par le propriétaire : tag annoté sur le commit de clôture `a18ccaf` (backend `790b760`, frontend `5e9884f`, correctifs d'alignement `c0383f5` et `a18ccaf`), poussé sur `origin`.
