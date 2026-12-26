<?php

namespace Tests;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Database\Seeders\RoomCategoriesSeeder;
use Database\Seeders\RoomsSeeder;
use Illuminate\Foundation\Http\Middleware\ValidateCsrfToken;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Illuminate\Support\Str;

abstract class TestCase extends BaseTestCase
{
    /**
     * Crée les 6 rôles et les permissions du lot 1 (matrice §2.3).
     */
    protected function seedRolesAndPermissions(): void
    {
        $this->seed(RolesAndPermissionsSeeder::class);
    }

    /**
     * Crée les catégories, la grille tarifaire (§5.3) et les 20 chambres réelles (DEC-015).
     */
    protected function seedRoomCatalog(): void
    {
        $this->seed(RoomCategoriesSeeder::class);
        $this->seed(RoomsSeeder::class);
    }

    /**
     * Crée un compte portant les rôles demandés.
     *
     * @param  list<string>  $roleCodes
     * @param  array<string, mixed>  $attributes
     */
    protected function createUser(array $roleCodes = [], array $attributes = []): User
    {
        $user = User::factory()->create($attributes);

        if ($roleCodes !== []) {
            $user->roles()->sync(
                Role::query()->whereIn('code', $roleCodes)->pluck('id')->all(),
            );
        }

        return $user->fresh(['roles.permissions']);
    }

    /**
     * Mot de passe aléatoire pour les tests : aucun mot de passe n'est écrit
     * dans le dépôt (DEC-012).
     */
    protected function randomPassword(): string
    {
        return Str::password(24);
    }

    /**
     * Simule les requêtes du SPA (domaine stateful Sanctum) sans jeton CSRF,
     * afin de tester la session de bout en bout. Le contrôle CSRF fait l'objet
     * d'un test dédié.
     */
    protected function actingAsSpa(): static
    {
        config(['sanctum.stateful' => ['localhost:5173']]);

        $this->withHeader('Referer', 'http://localhost:5173');
        $this->withoutMiddleware(ValidateCsrfToken::class);

        return $this;
    }
}
