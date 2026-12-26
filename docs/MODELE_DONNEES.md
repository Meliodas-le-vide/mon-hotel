# Modèle de données — Mon Hôtel (lot 0)

État réel de la base de données à la fin du lot 0. **Aucune table métier n'existe** (DEC-008) : seules les tables par défaut de Laravel et la table de Sanctum sont créées. Le modèle conceptuel et logique cible est décrit au §15 du [cahier des charges](Cahier_des_charges_Hotel_V1_2.md) et sera implémenté lot par lot.

## 1. Principes

- MySQL 8.4, moteur InnoDB, encodage `utf8mb4` (DEC-002).
- Migrations Laravel reproductibles dans `backend/database/migrations/`.
- Deux bases distinctes : `mon_hotel` (développement) et `mon_hotel_testing` (tests PHPUnit, configurée dans `backend/phpunit.xml`).
- Aucune donnée réelle de client, aucun paiement fictif dans les données ou les tests (§22, §23.3).

## 2. Tables existantes au lot 0

| Table | Origine | Rôle |
| --- | --- | --- |
| `users` | migration Laravel par défaut | Comptes utilisateurs techniques (colonnes : `id`, `name`, `email` unique, `email_verified_at`, `password`, `remember_token`, `created_at`, `updated_at`) |
| `password_reset_tokens` | migration Laravel par défaut | Jetons de réinitialisation de mot de passe |
| `sessions` | migration Laravel par défaut | Sessions (`SESSION_DRIVER=database`) |
| `cache` | migration Laravel par défaut | Magasin de cache (`CACHE_STORE=database`) |
| `cache_locks` | migration Laravel par défaut | Verrous de cache |
| `jobs` | migration Laravel par défaut | File d'attente (`QUEUE_CONNECTION=database`) |
| `job_batches` | migration Laravel par défaut | Lots de tâches en file |
| `failed_jobs` | migration Laravel par défaut | Tâches en échec |
| `personal_access_tokens` | migration publiée par Laravel Sanctum | Jetons d'accès Sanctum (`tokenable`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`) |

## 3. Seeders

`backend/database/seeders/DatabaseSeeder.php` est encore le seeder par défaut de Laravel : `php artisan db:seed` crée un compte de démonstration `test@example.com`. Ce compte n'est **pas** un compte métier :

- les comptes réels, les rôles et les permissions arrivent au lot 1 ;
- le nombre de comptes nécessaires dépend de Q15 (question ouverte, §24) ;
- le seeder sera remplacé par des données de démonstration fictives au lot 1 (§22).

## 4. Commandes utiles

```powershell
$php = 'C:\laragon\bin\php\php-8.3.38-Win32-vs16-x64\php.exe'
Set-Location C:\laragon\www\mon-hotel\backend

& $php artisan migrate         # applique les migrations sur mon_hotel
& $php artisan migrate:status  # état des migrations
& $php artisan migrate:fresh   # ATTENTION : supprime toutes les tables de mon_hotel
& $php artisan db:seed         # seeder par défaut (compte de test Laravel)
```

## 5. Ce qui reste à modéliser (lots suivants)

Le §15 du cahier des charges décrit le modèle cible (administration et sécurité, employés et clients, hôtel, restaurant et bar, stocks et achats, facturation et paiements, caisses et dépenses, journal d'audit et paramètres, contraintes, FNE). Les points suivants restent ouverts et ne doivent pas être tranchés par hypothèse (§24) : Q01 (numéros et catégories des chambres), Q04 (réservation multi-chambres), Q07/Q08 (tables du bar et du restaurant), Q13 (seuils d'alerte de stock), Q24 (boisson à table imputée sur la chambre), entre autres. Chaque table créée sera ajoutée à ce document avec ses contraintes et ses migrations.
