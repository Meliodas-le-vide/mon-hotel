# API HTTP — Mon Hôtel (lots 1 à 3)

État réel des contrats HTTP à la fin du **backend du lot 3** : authentification Sanctum, comptes, rôles, permissions, journal d'audit, chambres et tarifs (lot 2), puis **clients, réservations, disponibilité et « Mon profil »** (lot 3). Les autres routes métier du §16 du cahier des charges seront ajoutées lot par lot, avec les mêmes conventions.

## 1. URL de base et accès

| Accès | URL | Usage |
| --- | --- | --- |
| Direct | `http://localhost:8000` | Outils (curl, Postman) — nécessite l'en-tête `Referer: http://localhost:5173` pour les requêtes de session |
| Via le proxy Vite | `http://localhost:5173` | Chemin utilisé par le SPA (décision DEC-005) |

Préfixe API : `/api`. Réponses en JSON UTF-8.

## 2. Conventions

- **Session Sanctum (cookies)** : le SPA appelle d'abord `GET /sanctum/csrf-cookie`, puis envoie le cookie `XSRF-TOKEN` décodé dans l'en-tête `X-XSRF-TOKEN` pour `POST`, `PUT`, `PATCH`, `DELETE`. Les requêtes doivent porter l'origine du SPA (`Referer`/`Origin` `http://localhost:5173` ou `FRONTEND_URL`) pour être reconnues comme *stateful* (session + CSRF). En développement, le proxy Vite le fait naturellement.
- **En-têtes du SPA** : `Accept: application/json`, `Content-Type: application/json` (si corps), cookies de session (`credentials: 'include'`).
- **Identifiant de requête** : chaque réponse de l'API porte l'en-tête `X-Request-Id` (fourni par l'appelant s'il respecte `[A-Za-z0-9._-]{8,64}`, sinon généré). Il est enregistré dans le journal d'audit (§18, DEC-013).
- **Codes** : 200/201 succès, 204 sans contenu, 401 non authentifié, 403 interdit (permission manquante, compte désactivé, mot de passe temporaire), 404 introuvable, 422 validation, 429 limitation.
- **Erreurs** : corps JSON `{ "message": "…" }` en français, et `errors` (clé → messages) pour les erreurs 422. Jamais de trace technique (§13.1).
- **Pagination** : `data`, `links`, `meta` (format Laravel Resource Collection) ; paramètre `page`.

## 3. Authentification

### `POST /api/login` — connexion

Corps : `{ "username": "admin", "password": "…" }` (l'identifiant est insensible à la casse).

- `200` : `{ "user": { id, name, username, email, phone, is_active, must_change_password, roles: [{ code, label }], permissions: ["…"] , created_at } }` ; la session Sanctum est ouverte (cookie). `phone` (téléphone) est ajouté au lot 3.
- `422` : `errors.username = "Identifiant ou mot de passe incorrect."` — message générique, que l'identifiant existe ou non.
- `403` : `{ "message": "Ce compte est désactivé. Contactez un administrateur." }` (mot de passe correct mais compte désactivé, §2.2).
- `429` : `{ "message": "Trop de tentatives de connexion. Veuillez réessayer dans quelques instants." }` + en-tête `Retry-After` — 5 échecs par minute par identifiant + IP (DEC-012).
- Audit : `auth.login` (succès), `auth.login_failed` (échec, avec `reason` `invalid_credentials` ou `account_disabled` et l'identifiant tenté).

### `POST /api/logout` — déconnexion

Session requise. Ferme la session et invalide le jeton CSRF. Réponse `204`. Audit : `auth.logout`.

### `GET /api/me` — utilisateur connecté

Session requise. Réponse `200` : `{ "user": { … } }` avec rôles et codes de permission (voir ci-dessus). Accessible même lorsqu'un changement de mot de passe est obligatoire. `401` en français si non authentifié.

### `PUT /api/password` — changer son propre mot de passe

Session requise, **accessible pendant la phase de mot de passe temporaire**. Corps : `{ "current_password": "…", "password": "…", "password_confirmation": "…" }`. Le nouveau mot de passe fait au moins 10 caractères (DEC-012).

- `204` : mot de passe changé, `must_change_password` repassé à `false`.
- `422` : `errors.current_password = "Le mot de passe actuel est incorrect."` ou erreurs sur `password` (longueur, confirmation).
- Audit : `user.password_changed` (aucune valeur de mot de passe enregistrée).

### Garde-fous de session (middlewares)

| Situation | Comportement |
| --- | --- |
| Compte désactivé (`is_active = false`) | Toute requête authentifiée → `403` `{ "message": "Ce compte est désactivé. Contactez un administrateur." }` ; sessions supprimées à la désactivation |
| Mot de passe temporaire (`must_change_password = true`) | Routes de gestion → `403` `{ "message": "Vous devez d'abord changer votre mot de passe.", "code": "password_change_required" }` ; `/api/me`, `/api/logout` et `/api/password` restent accessibles |

## 4. Comptes utilisateurs — permission `users.manage` (administrateur uniquement)

| Méthode | Route | Action |
| --- | --- | --- |
| GET | `/api/users?search=…&page=…` | Liste paginée (15 par page), triée par identifiant ; `search` porte sur nom, identifiant et e-mail |
| POST | `/api/users` | Création d'un compte |
| PATCH | `/api/users/{user}` | Modification (nom, identifiant, e-mail, rôles) |
| POST | `/api/users/{user}/activate` | Réactivation |
| POST | `/api/users/{user}/deactivate` | Désactivation (sessions supprimées) |
| POST | `/api/users/{user}/password` | Réinitialisation du mot de passe par l'administrateur |

**Création** (`POST /api/users`) : `{ "name", "username", "email?" (facultatif), "roles": ["reception"], "password", "password_confirmation" }`. Réponse `201` avec le compte créé : `is_active = true`, `must_change_password = true` (mot de passe temporaire, DEC-012). L'identifiant est unique (lettres, chiffres, tirets, soulignés, minuscules), le mot de passe fait au moins 10 caractères. Aucun mot de passe n'apparaît dans la réponse ni dans l'audit. Audit : `user.created`.

**Modification** (`PATCH /api/users/{user}`) : champs facultatifs `name`, `username`, `email`, `roles`. Audit : `user.updated` (anciennes et nouvelles valeurs, rôles inclus).

**Activation / désactivation** : `POST …/activate` et `POST …/deactivate` renvoient le compte à jour. La désactivation supprime les sessions du compte. Audit : `user.activated`, `user.deactivated`.

**Réinitialisation** (`POST /api/users/{user}/password`) : `{ "password", "password_confirmation" }` ; le compte repasse en `must_change_password = true` et ses sessions sont supprimées. Audit : `user.password_reset` (sans mot de passe).

**Garde-fous (422)** :

| Cas | Clé d'erreur et message |
| --- | --- |
| Un administrateur désactive son propre compte | `account` : « Vous ne pouvez pas désactiver votre propre compte. » |
| Désactivation du dernier administrateur actif | `account` : « Impossible de désactiver le dernier administrateur actif. » |
| Retrait du rôle administrateur au dernier administrateur actif | `roles` : « Impossible de retirer le rôle administrateur au dernier administrateur actif. » |
| Rôle inconnu | `roles` ou `roles.{n}` : « Un ou plusieurs rôles sont inconnus. » / « La valeur choisie pour rôle est invalide. » |

## 5. Rôles et permissions — permission `roles.manage` (administrateur uniquement)

Les 6 rôles sont fixes (`admin`, `manager`, `reception`, `waiter`, `bar_manager`, `kitchen_manager`) ; l'administrateur coche ou décoche les permissions de chaque rôle (DEC-012).

| Méthode | Route | Action |
| --- | --- | --- |
| GET | `/api/roles` | Les 6 rôles, avec `permissions` (codes accordés) |
| GET | `/api/permissions` | Catalogue des 19 permissions (`code`, `label`, `module`), trié par module puis code |
| PUT | `/api/roles/{role}/permissions` | Remplace la liste des permissions du rôle : `{ "permissions": ["rooms.view", "…"] }` (liste vide acceptée) |

- `200` : rôle à jour. `422` : `permissions.{n}` (code inconnu), `permissions` : « Le rôle administrateur doit conserver les permissions « users.manage » et « roles.manage ». » (garde-fou contre l'enfermement, complément de DEC-012), ou `permissions` : « Le rôle Responsable bar ne peut pas recevoir la permission d'imputation sur chambre (DEC-009). » (garde-fou DEC-009).
- Audit : `role.permissions_updated` (anciennes et nouvelles listes de codes).

## 6. Journal d'audit — permission `audit.view` (administrateur et gérant)

`GET /api/audit-logs` — lecture seule, tri du plus récent au plus ancien, 25 entrées par page.

Filtres (tous facultatifs) : `user` (id utilisateur), `action` (code exact, ex. `auth.login`), `from` et `to` (dates `AAAA-MM-JJ`, bornes incluses, interprétées en UTC), `page`.

Chaque entrée : `id`, `created_at` (ISO 8601 UTC, suffixe `+00:00`), `user` (`{ id, name, username }` ou `null`), `actor_username`, `action`, `entity`, `entity_id`, `old_values`, `new_values`, `ip_address`, `user_agent`, `request_id`.

Événements tracés au lot 1 (DEC-013) : `auth.login`, `auth.login_failed`, `auth.logout`, `user.created`, `user.updated`, `user.activated`, `user.deactivated`, `user.password_reset`, `user.password_changed`, `role.permissions_updated`. Ajoutés au lot 2 : `room.updated`, `room.status_updated`. Ajoutés au lot 3 (DEC-021) : `client.created`, `client.updated`, `reservation.created`, `reservation.updated`, `reservation.cancelled`, `reservation.no_show`, `user.profile_updated`. Le journal est non modifiable et sans purge ; il ne contient jamais de mot de passe, jeton, cookie ni identifiant de session.

## 7. Chambres et tarifs — permission `rooms.view` (lot 2, DEC-015 et DEC-016)

| Méthode | Route | Permission | Action |
| --- | --- | --- | --- |
| GET | `/api/rooms` | `rooms.view` | Les 20 chambres, triées par ordre de création, avec catégorie, état et tarif de nuit |
| GET | `/api/room-categories` | `rooms.view` | Les 2 catégories (« En bas », « En haut ») et leurs 6 formules tarifaires (§5.3) |
| PATCH | `/api/rooms/{room}` | `rooms.manage` | Renommer, changer la catégorie, la zone, la description ou l'activation |
| POST | `/api/rooms/{room}/status` | `rooms.status` | Changer l'état opérationnel (Libre, À nettoyer, En maintenance) |

**Chambre (`GET /api/rooms`)** : `id`, `name` (nom unique, accents et apostrophes respectés), `category { id, code, name }`, `floor_or_area`, `description`, `operational_status` (`libre`, `occupee`, `a_nettoyer`, `en_maintenance`), `operational_status_label` (« Libre », « Occupée », « À nettoyer », « En maintenance »), `is_active`, `night_rate` (montant de la formule Nuit en FCFA, ex. 10000 pour « En bas », 15000 pour « En haut »).

**Catégories (`GET /api/room-categories`)** : `id`, `code` (`cat-1`, `cat-2`), `name` (« En bas », « En haut »), `description`, `night_rate`, `rates` : liste de 6 formules `{ rate_type, label, duration_value, duration_unit, amount }` — `horaire_1h`, `horaire_2h`, `horaire_3h`, `repos`, `nuit`, `sejour_24h` (montants du §5.3, RG005/RG006).

**Modification (`PATCH /api/rooms/{room}`)** : champs facultatifs `name` (unique, 100 caractères max), `room_category_id`, `floor_or_area`, `description`, `is_active`. `422` si le nom est déjà utilisé (message français) ou si la catégorie n'existe pas. Audit : `room.updated` (nom, catégorie, zone, description, activation — avant/après).

**Changement d'état (`POST /api/rooms/{room}/status`)** : `{ "status": "libre" | "a_nettoyer" | "en_maintenance" }`.

- `200` : chambre à jour (`operational_status`, `operational_status_label`). Un changement vers l'état courant est accepté sans effet ni audit.
- `422` `errors.status` : « L'état « Occupée » ne peut pas être choisi manuellement : il provient du check-in (lot 4). »
- `422` `errors.status` : « Une chambre occupée ne peut pas changer d'état manuellement : son état sera mis à jour par les opérations de séjour. »
- `422` si la valeur d'état est inconnue. `403` sans la permission `rooms.status`.
- Audit : `room.status_updated` (état avant/après).

**Droits (DEC-016)** : `rooms.view` admin, gérant, réception ; `rooms.manage` admin et gérant ; `rooms.status` admin, gérant et réception.

**Écran SPA** : `/app/chambres` (plan des chambres en deux sections, changement d'état en deux clics pour la réception, renommage réservé à `rooms.manage`, grille tarifaire consultable) — voir `DESIGN.md` §6.1 et DEC-017.

## 8. Clients, réservations, disponibilité et profil (lot 3, DEC-021)

**Permissions** : `clients.manage` (fiches clients), `reservations.manage` (réservations et disponibilité) — administrateur, gérant et réception ; aucune nouvelle permission. Le profil (`/api/profile`) est ouvert à tout utilisateur connecté.

### Clients — permission `clients.manage`

| Méthode | Route | Action |
| --- | --- | --- |
| GET | `/api/clients?search=…&page=…` | Liste paginée (15 par page), triée par nom puis prénom ; `search` porte sur nom, prénom et téléphone ; chaque client porte `reservations_count` |
| POST | `/api/clients` | Création d'une fiche client |
| GET | `/api/clients/{client}` | Fiche client + ses réservations (`reservations`, de la plus récente à la plus ancienne) |
| PATCH | `/api/clients/{client}` | Modification (champs facultatifs, mêmes règles) |

**Champs** : `last_name` (**obligatoire**, 100), `phone` (**obligatoire**, 30), `first_name` (facultatif, 100), `email` (facultatif, e-mail, 255), `address` (facultatif, 255), `identity_document_type` (facultatif, 50), `identity_document_number` (facultatif, 50), `notes` (facultatif, 2000). Réponse : `id`, `first_name`, `last_name`, `full_name`, `phone`, `email`, `address`, `identity_document_type`, `identity_document_number`, `notes`, `reservations_count`, `reservations` (si chargées), `created_at`, `updated_at`. Aucune suppression. Audit : `client.created`, `client.updated`.

### Réservations — permission `reservations.manage`

| Méthode | Route | Action |
| --- | --- | --- |
| GET | `/api/reservations?status=&room_id=&client_id=&search=&from=&to=&page=` | Liste paginée (15 par page), de l'arrivée la plus récente à la plus ancienne ; `from`/`to` filtrent par chevauchement de période ; `search` porte sur la référence, le nom, le prénom et le téléphone du client |
| POST | `/api/reservations` | Création : `{ client_id, room_id, expected_arrival_at, expected_departure_at, notes? }` |
| GET | `/api/reservations/{reservation}` | Détail + `warnings` |
| PATCH | `/api/reservations/{reservation}` | Modification (client, chambre, dates/heures, notes) tant que la réservation est `confirmee` |
| POST | `/api/reservations/{reservation}/cancel` | Annulation sans frais : `{ reason? }` |
| POST | `/api/reservations/{reservation}/no-show` | Non-présentation marquée à la main |
| GET | `/api/availability?arrival=…&departure=…` | Disponibilité des chambres actives sur `[arrivée, départ[` |

**Réservation** : `id`, `reference` (`RES-AAAA-NNNN`, unique), `status` (`confirmee`, `arrivee`, `annulee`, `non_presentee`), `status_label` (« Confirmée », « Arrivée », « Annulée », « Non présentée »), `client { id, full_name, first_name, last_name, phone }`, `room { id, name, category { code, name } }`, `expected_arrival_at` / `expected_departure_at` (ISO 8601, fuseau métier), `estimated_amount` (nullable), `notes`, `created_by { id, name, username }`, `cancelled_at`, `cancellation_reason`, `created_at`, `updated_at`. Les réponses de création, détail, modification, annulation et non-présentation portent aussi `warnings` (liste de messages français, ex. chambre en maintenance pour une arrivée future).

**Règles (422 en français)** :

- arrivée obligatoire, non passée (`after_or_equal:now`), départ strictement postérieur à l'arrivée ; une réservation = une seule chambre ;
- chevauchement interdit avec une réservation `confirmee` ou `arrivee` sur la même chambre (`errors.room_id` : « Cette chambre n'est pas disponible sur la période choisie. ») ; un départ peut coïncider avec l'arrivée suivante ; les réservations `annulee` et `non_presentee` ne bloquent plus ;
- chambre `en_maintenance` : refus pour une arrivée le jour même (`errors.room_id` : « Chambre en maintenance : réservation impossible pour une arrivée aujourd'hui. ») ; pour une date future, création acceptée avec l'avertissement « Chambre en maintenance : elle devra être remise en service avant l'arrivée. » (`warnings`) ;
- montant estimé **indicatif** : renseigné uniquement pour la formule Nuit (arrivée 22:00, départ 12:00 à partir du lendemain) = tarif Nuit de la catégorie × nombre de nuits ; sinon `estimated_amount = null` (« à calculer ») ;
- annulation : réservée à une réservation `confirmee` (sinon 422 « Cette réservation est déjà annulée. » ou « Seule une réservation confirmée peut être annulée. »), ligne conservée avec `cancelled_at`, `cancelled_by`, `cancellation_reason` ; non-présentation : uniquement depuis `confirmee` ;
- modification refusée si la réservation n'est plus `confirmee`.

**Disponibilité** : `{ data: [ { id, name, category { code, name }, floor_or_area, operational_status, operational_status_label, night_rate, available, warning } ], meta: { arrival, departure } }` pour chaque chambre active ; `warning` reprend les messages de maintenance, `available` vaut `false` en cas de chevauchement ou de maintenance le jour même.

**Audits** : `reservation.created`, `reservation.updated`, `reservation.cancelled`, `reservation.no_show`.

**Écrans SPA (DEC-022)** : `/app/clients` (cartes, fiche et historique), `/app/reservations` (liste filtrable, formulaire avec bouton « Nuit », annulation, non-présentation), `/app/profil` (e-mail/téléphone modifiables, nom et rôle en lecture seule, mot de passe) — voir `DESIGN.md` §6.3 et §7.2.

### « Mon profil » — tout utilisateur connecté (mot de passe à jour)

`PATCH /api/profile` — corps : `{ email?, phone? }` (chaque champ facultatif, `null` pour effacer ; e-mail valide et unique). Réponse `200` : `{ data: { …compte } }` (même forme que `/api/me`). **`name` et `roles` sont en lecture seule** : s'ils sont envoyés → `422` « Le champ nom ne peut pas être modifié ici. » / « Le champ rôles ne peut pas être modifié ici. ». Audit : `user.profile_updated`.

## 9. Catalogue des permissions (matrice §2.3)

| Module | Code | Libellé | Attribution initiale (§2.3) |
| --- | --- | --- | --- |
| Chambres | `rooms.view` | Consulter les chambres | admin, manager, reception |
| Chambres | `rooms.manage` | Modifier une chambre (nom, catégorie, activation) | admin, manager (DEC-016) |
| Chambres | `rooms.status` | Changer l'état d'une chambre | admin, manager, reception (DEC-016) |
| Réservations | `reservations.manage` | Créer ou modifier une réservation | admin, manager, reception |
| Séjours | `stays.checkin_checkout` | Effectuer un check-in ou un check-out | admin, manager, reception |
| Tarifs | `rates.manage` | Modifier les tarifs | admin, manager |
| Clients | `clients.manage` | Gérer les clients | admin, manager, reception (waiter/bar : « selon besoin », non accordé au seed) |
| Restaurant | `restaurant.orders.create` | Créer une commande restaurant | admin, manager, waiter |
| Restaurant | `restaurant.kitchen.update` | Mettre à jour la préparation cuisine | admin, manager, kitchen_manager |
| Restaurant | `restaurant.orders.impute` | Imputer une consommation à une chambre | admin, manager (reception/waiter : « selon autorisation » ; bar : jamais — DEC-009) |
| Bar | `bar.sales.create` | Enregistrer une vente au bar | admin, manager, waiter, bar_manager |
| Finance | `payments.collect` | Encaisser un paiement | admin, manager, reception, waiter, bar_manager |
| Stocks | `stock.manage` | Gérer les stocks | admin, manager, bar_manager (waiter/kitchen : « selon autorisation ») |
| Achats | `purchases.create` | Enregistrer un achat | admin, manager |
| Dépenses | `expenses.create` | Enregistrer une dépense | admin, manager |
| Rapports | `reports.financial.view` | Consulter les rapports financiers | admin, manager |
| Administration | `users.manage` | Gérer les utilisateurs | admin uniquement (DEC-012) |
| Administration | `roles.manage` | Gérer les rôles et permissions | admin uniquement (DEC-012) |
| Administration | `audit.view` | Consulter le journal d'audit | admin, manager |

Le contrôle est **granulaire** : les routes vérifient le code de permission (Gate + middleware `can:`), jamais le nom du rôle (§2.3).

## 10. Routes du lot 0 conservées

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/up` | Santé minimale de l'application Laravel |
| GET | `/api/health` | Point de santé JSON (`application`, `status`, `timezone`, `timestamp`) |
| GET | `/sanctum/csrf-cookie` | Cookie `XSRF-TOKEN` pour les requêtes de session (204) |

## 11. Tests de contrat (PHPUnit)

| Fichier | Ce qui est vérifié |
| --- | --- |
| `tests/Feature/HealthTest.php` | `/up` et `/api/health` |
| `tests/Feature/SpaLinkTest.php` | CORS avec credentials, préflight, route CSRF Sanctum |
| `tests/Feature/AuthTest.php` | Connexion (identifiant court, casse, message générique, compte désactivé, limitation 5/min), `/api/me`, déconnexion, domaine stateful du SPA, 401/404/403 en français, `X-Request-Id` |
| `tests/Feature/PasswordTest.php` | Blocage tant que le mot de passe temporaire n'est pas changé, changement de son propre mot de passe, règles 10 caractères + confirmation, aucun secret dans l'audit |
| `tests/Feature/UsersApiTest.php` | Liste, recherche, création (mot de passe temporaire), modification, activation/désactivation (sessions révoquées), réinitialisation, garde-fous (auto-désactivation, dernier admin), contrôle par permission, **serveur avec mot de passe à jour → 403 sur `/api/users`, `/api/roles`, `/api/audit-logs` et `/api/permissions`** |
| `tests/Feature/RolesPermissionsApiTest.php` | 6 rôles, 19 permissions, matrice initiale (§2.3, DEC-009, DEC-016), modification des permissions d'un rôle, garde-fou du rôle admin, **garde-fou DEC-009 (le rôle bar ne peut pas recevoir l'imputation sur chambre)**, contrôle granulaire |
| `tests/Feature/RoomsApiTest.php` | 20 chambres réelles (noms exacts, accents et apostrophes, 10 + 10), grille tarifaire §5.3 (6 formules par catégorie), `rooms.view` (accès et refus), 401 sans session, seeders idempotents |
| `tests/Feature/RoomManagementApiTest.php` | `rooms.manage` (renommage, unicité 422, catégorie, activation, audit `room.updated`), `rooms.status` (réception/gerant/admin autorisés, serveur 403, audit `room.status_updated`), état « Occupée » non manuel (422), chambre occupée non modifiable manuellement (422), état inconnu refusé |
| `tests/Feature/ClientsApiTest.php` | Création (champs obligatoires et facultatifs, audit), modification auditée, validation (nom/téléphone obligatoires, e-mail), recherche par nom/téléphone, nombre et historique des réservations, 403 sans `clients.manage`, 401 sans session |
| `tests/Feature/ReservationsApiTest.php` | Création (référence `RES-AAAA-NNNN`, statut `confirmee`, audit), montant estimé Nuit (22h→12h) et « à calculer » sinon, validation des dates, chevauchement et bornes `[arrivée, départ[`, maintenance (refus le jour même, avertissement futur), modification avec re-contrôle et audit, annulation sans frais conservée et libération de la chambre, non-présentation manuelle, permissions, 401 |
| `tests/Feature/ReservationAvailabilityApiTest.php` | Disponibilité (chambres actives, conflits, chambre inactive exclue, maintenance jour même/future, réservation annulée non bloquante), validation des paramètres, filtres de la liste (statut, chambre, client, recherche, période, pagination) |
| `tests/Feature/ProfileApiTest.php` | `PATCH /api/profile` : e-mail et téléphone modifiables avec audit et `phone` dans `/api/me`, nom et rôles refusés (lecture seule), e-mail valide/unique/effaçable, 401 sans session |
| `tests/Feature/AuditLogsApiTest.php` | Accès admin + gérant, refus des autres rôles, filtres (action, utilisateur, période), contenu et absence de secret, lecture seule, `X-Request-Id` |
| `tests/Feature/DemoUsersSeederTest.php` | Comptes de démonstration : un par rôle, mots de passe lus dans l'environnement, aucun compte sans variable, rien en production |

## 12. Exemple de parcours SPA (développement)

```text
1. GET  /sanctum/csrf-cookie                → cookie XSRF-TOKEN
2. POST /api/login { username, password }   → 200 + cookie de session (ou 422 / 403 / 429)
3. GET  /api/me                             → 200 { user: { …, phone, must_change_password } }
4. PUT  /api/password { current, new }      → 204 si mot de passe temporaire
5. GET  /api/users | /api/roles | /api/audit-logs | /api/rooms | /api/room-categories selon permissions
6. PATCH /api/rooms/{room} | POST /api/rooms/{room}/status selon permissions
7. GET  /api/clients | POST /api/clients | GET /api/availability?arrival=…&departure=…
8. POST /api/reservations | PATCH /api/reservations/{id} | POST …/cancel | POST …/no-show
9. PATCH /api/profile { email?, phone? }    → 200 (nom et rôles en lecture seule)
10. POST /api/logout                        → 204
```


