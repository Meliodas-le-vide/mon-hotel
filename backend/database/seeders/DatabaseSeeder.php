<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Données de départ du lot 1 : rôles et permissions (cahier des charges
     * §2), puis comptes de démonstration locaux sans secret versionné (DEC-012).
     */
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
            DemoUsersSeeder::class,
        ]);
    }
}
