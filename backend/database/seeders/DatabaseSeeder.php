<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Données de départ : rôles et permissions (§2, DEC-012), catégories et
     * grille tarifaire des chambres (§5.3, DEC-015), les 20 chambres réelles
     * (DEC-015), puis comptes de démonstration locaux sans secret versionné.
     */
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
            RoomCategoriesSeeder::class,
            RoomsSeeder::class,
            DemoUsersSeeder::class,
        ]);
    }
}
