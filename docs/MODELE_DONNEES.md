# Modèle de données — Mon Hôtel (lots 1, 2 et 3, backend)

État réel de la base de données à la fin du **backend du lot 3** : socle, comptes, rôles, permissions, journal d'audit, **chambres, catégories et grille tarifaire**, puis **clients et réservations** (avec le téléphone des comptes). Les tables métier des lots suivants (séjours, factures, stocks…) ne sont pas encore créées ; le modèle cible est décrit au §15 du [cahier des charges](Cahier_des_charges_Hotel_V1_2.md).

## 1. Principes

- MySQL 8.4, moteur InnoDB, encodage `utf8mb4` (DEC-002).
- Migrations Laravel reproductibles dans `backend/database/migrations/` ; deux bases : `mon_hotel` (développement) et `mon_hotel_testing` (tests PHPUnit, `backend/phpunit.xml`).
- Aucune donnée réelle de client, aucun paiement fictif dans les données ou les tests (§22, §23.3).
- Horodatage de l'audit en UTC ; le reste des dates utilise le fuseau de l'application (`Africa/Abidjan`, UTC+0).

## 2. Tables du socle (lot 0, conservées)

| Table | Origine | Rôle |
| --- | --- | --- |
| `password_reset_tokens` | migration Laravel par défaut | Jetons de réinitialisation de mot de passe |
| `sessions` | migration Laravel par défaut | Sessions (`SESSION_DRIVER=database`) ; lignes supprimées à la désactivation d'un compte et à la réinitialisation d'un mot de passe |
| `cache`, `cache_locks` | migration Laravel par défaut | Cache et verrous (`CACHE_STORE=database`) |
| `jobs`, `job_batches`, `failed_jobs` | migration Laravel par défaut | File d'attente (`QUEUE_CONNECTION=database`) |
| `personal_access_tokens` | Laravel Sanctum | Jetons d'accès Sanctum (non utilisés par le SPA, qui fonctionne par cookie de session — DEC-005) |

## 3. Tables du lot 1

### 3.1 `users` — comptes d'accès (DEC-012)

Colonnes : `id`, `name`, `username` (**unique**, 50 caractères, minuscules, `alpha_dash`), `email` (**facultatif**, unique si renseigné), `phone` (facultatif, 30 caractères — ajouté au lot 3, modifiable par l'utilisateur via « Mon profil », DEC-021), `email_verified_at`, `password` (haché), `is_active` (booléen, défaut `true`), `must_change_password` (booléen, défaut `true`), `remember_token`, `created_at`, `updated_at`.

- Un compte n'est jamais supprimé : il est **désactivé** puis éventuellement réactivé (§2.2).
- Chaque compte créé par l'administrateur ou dont le mot de passe est réinitialisé repasse en `must_change_password = true` (mot de passe temporaire).
- Aucune colonne `employee_id` ni table `employees` au lot 1 (DEC-012).

### 3.2 `roles` — rôles fixes (DEC-012)

`id`, `code` (unique), `label`, `description`, `created_at`, `updated_at`.
Six rôles seedés, aucun rôle personnalisé : `admin` (Administrateur), `manager` (Gérant), `reception` (Réceptionniste), `waiter` (Serveur), `bar_manager` (Responsable bar), `kitchen_manager` (Responsable cuisine).

### 3.3 `permissions` — permissions granulaires (§2.3)

`id`, `code` (unique, ex. `users.manage`), `label`, `module`, `created_at`, `updated_at`. 19 permissions seedées (catalogue dans [`API.md`](API.md) §9, source : `RolesAndPermissionsSeeder::permissions()`), dont `rooms.manage` et `rooms.status` ajoutées au lot 2 (DEC-016).

### 3.4 `role_permission` — permissions d'un rôle

`role_id`, `permission_id` — clé primaire composite, clés étrangères en cascade. Les permissions sont **uniquement** portées par les rôles (pas de table `user_permission`, DEC-012).

### 3.5 `user_role` — rôles d'un utilisateur

`user_id`, `role_id` — clé primaire composite, clés étrangères en cascade. Un utilisateur peut cumuler plusieurs rôles (§2.2).

### 3.6 `audit_logs` — journal d'audit (DEC-013, §18)

| Colonne | Type | Description |
| --- | --- | --- |
| `id` | clé primaire | — |
| `user_id` | FK `users`, nullable (`nullOnDelete`) | Utilisateur responsable ; `null` pour un échec de connexion ou une action système |
| `actor_username` | chaîne 50, nullable | Identifiant connu ou **tenté** (échec de connexion) |
| `action` | chaîne 80, indexée | Code d'événement (`auth.login`, `user.created`, `role.permissions_updated`…) |
| `entity`, `entity_id` | chaînes, indexées ensemble | Entité concernée (`user`, `role`) et son identifiant |
| `old_values`, `new_values` | JSON, nullable | Valeurs utiles avant/après ; **jamais** de mot de passe, jeton, cookie ni identifiant de session |
| `ip_address` | chaîne 45, nullable | IP de la requête |
| `user_agent` | texte, nullable | Agent utilisateur |
| `request_id` | chaîne 64, nullable | Identifiant de requête (`X-Request-Id`) |
| `created_at` | horodatage UTC, indexé | Date de l'événement |

Le journal est **en lecture seule** : le modèle `AuditLog` refuse toute mise à jour ou suppression (exception), et aucune route d'écriture n'existe. Il n'est pas purgé (DEC-013).

### 3.7 `room_categories`, `rooms`, `room_rates` — chambres (lot 2, DEC-015, §15.3)

| Table | Colonnes | Règles |
| --- | --- | --- |
| `room_categories` | `id`, `code` (unique, 20), `name` (100), `description` (nullable), `created_at`, `updated_at` | Deux catégories fixes : `cat-1` « En bas » et `cat-2` « En haut » |
| `rooms` | `id`, `room_category_id` (FK `room_categories`), `name` (**unique**, 100), `floor_or_area` (50), `description` (nullable), `operational_status` (20, défaut `libre`, indexé), `is_active` (booléen, défaut `true`), `created_at`, `updated_at` | **20 chambres réelles** identifiées par leur **nom** unique (accents et apostrophes respectés : Ouélé, M'Bahiakro, Grand Alépé…) ; le nom unique réalise le « numéro unique » du §5.1. États : `libre`, `occupee`, `a_nettoyer`, `en_maintenance` (énumération `RoomOperationalStatus`) ; « Occupée » n'est jamais saisi à la main (DEC-016) |
| `room_rates` | `id`, `room_category_id` (FK), `rate_type` (30), `label` (80), `duration_value` (nullable), `duration_unit` (nullable : `hour`/`day`), `amount` (FCFA), `valid_from` (date), `valid_until` (nullable), `created_at`, `updated_at` — **unique** (`room_category_id`, `rate_type`) | Grille validée du §5.3 (RG005/RG006) : 6 formules par catégorie (`horaire_1h`, `horaire_2h`, `horaire_3h`, `repos`, `nuit`, `sejour_24h`) ; date d'entrée en vigueur initiale : 26/12/2026 |


### 3.8 `clients` et `reservations` — clients et réservations (lot 3, DEC-021, §5.4, §5.5, §15.2, §15.3)

| Table | Colonnes | Règles |
| --- | --- | --- |
| `clients` | `id`, `first_name` (nullable, 100), `last_name` (100), `phone` (30, indexé), `email` (nullable, 255), `address` (nullable, 255), `identity_document_type` (nullable, 50), `identity_document_number` (nullable, 50), `notes` (texte nullable), `created_at`, `updated_at` | Nom et téléphone obligatoires, le reste facultatif ; pas d'unicité ; **aucune suppression** (historique conservé) ni **aucun client fictif** seedé (DEC-021) |
| `reservations` | `id`, `client_id` (FK `clients`), `room_id` (FK `rooms`), `reference` (**unique**, 30), `expected_arrival_at` (date-heure), `expected_departure_at` (date-heure), `status` (20, défaut `confirmee`, indexé), `estimated_amount` (FCFA, nullable), `notes` (texte nullable), `created_by` (FK `users`, nullable), `cancelled_at` (nullable), `cancelled_by` (FK `users`, nullable), `cancellation_reason` (nullable, 255), `created_at`, `updated_at` — index (`room_id`, `status`) et (`expected_arrival_at`, `expected_departure_at`) | Une réservation = une chambre ; statuts `confirmee`, `arrivee` (lot 4), `annulee`, `non_presentee` (énumération `ReservationStatus`) ; référence `RES-AAAA-NNNN` ; chevauchement interdit sur `[arrivée, départ[` (un départ peut coïncider avec l'arrivée suivante) ; `estimated_amount` = tarif Nuit × nombre de nuits uniquement pour la formule Nuit (22:00 → 12:00), sinon nul (« à calculer ») ; annulation sans frais conservée (aucune suppression) |

## 4. Seeders

| Seeder | Contenu | Remarques |
| --- | --- | --- |
| `RolesAndPermissionsSeeder` | 6 rôles, 19 permissions, matrice d'attribution initiale (§2.3, DEC-016) | Idempotent (`updateOrCreate` + `sync`) ; les cellules « Selon autorisation » / « Non ou limité » ne sont pas accordées ; aucune permission d'imputation pour le bar (DEC-009) ; `rooms.manage` pour admin + gérant, `rooms.status` pour admin + gérant + réception |
| `RoomCategoriesSeeder` | 2 catégories + 12 tarifs (§5.3) | Idempotent (`updateOrCreate` par code et par `(catégorie, rate_type)`) ; montants du §5.3 non modifiables sans décision |
| `RoomsSeeder` | Les 20 chambres réelles (DEC-015), état initial `libre`, actives, zone = nom de la catégorie | Idempotent en création (`firstOrCreate` par nom) : relancer le seeder ne modifie pas une chambre existante (nom, catégorie, état, activation) ; nécessite `RoomCategoriesSeeder` avant |
| `DemoUsersSeeder` | Un compte fictif **local** par rôle : `admin`, `gerant`, `reception`, `serveur`, `bar`, `cuisine` | Mots de passe lus dans `backend/.env` (`DEMO_ADMIN_PASSWORD`, `DEMO_MANAGER_PASSWORD`, `DEMO_RECEPTION_PASSWORD`, `DEMO_WAITER_PASSWORD`, `DEMO_BAR_MANAGER_PASSWORD`, `DEMO_KITCHEN_MANAGER_PASSWORD`), variables vides dans `.env.example`. Jamais écrits dans Git ni dans la documentation. Un compte dont la variable est vide n'est pas créé ; le seeder ne crée rien en production. `must_change_password = true` : changement obligatoire à la première connexion |
| `DatabaseSeeder` | Appelle `RolesAndPermissionsSeeder`, `RoomCategoriesSeeder`, `RoomsSeeder` puis `DemoUsersSeeder` | Remplace l'ancien compte de test Laravel `test@example.com` |

**Aucun client fictif** : les tables `clients` et `reservations` ne sont pas seedées (DEC-021) ; seuls les comptes de démonstration locaux existent et uniquement si leurs variables sont renseignées dans `backend/.env`.

## 5. Commandes utiles

```powershell
$php = 'C:\laragon\bin\php\php-8.3.38-Win32-vs16-x64\php.exe'
Set-Location C:\laragon\www\mon-hotel\backend

& $php artisan migrate              # applique les migrations sur mon_hotel
& $php artisan migrate:status       # état des migrations
& $php artisan db:seed              # rôles, permissions et comptes de démo (si variables .env renseignées)
& $php artisan migrate:fresh --seed # ATTENTION : recrée toutes les tables de mon_hotel puis re-seed
```

## 6. Ce qui reste à modéliser (lots suivants)

Le §15 du cahier des charges décrit le modèle cible. Restent à modéliser : employés, séjours (lot 4), restaurant et bar, stocks et achats, facturation et paiements, caisses et dépenses, paramètres et FNE. Les questions ouvertes du §24 ne doivent pas être tranchées par hypothèse : Q07/Q08 (tables du bar et du restaurant), Q13 (seuils d'alerte de stock), Q24 (boisson à table imputée sur la chambre), etc. Sont closes : Q01 (noms réels des chambres, DEC-015), Q04/Q05/Q06 (réservation une chambre, annulation sans frais, non-présentation manuelle, DEC-021) et Q19 (nom officiel « KLAMMAN Hôtel », DEC-006). Chaque table créée sera ajoutée à ce document avec ses contraintes et sa migration.

