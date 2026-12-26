<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Comptes de démonstration locaux — un compte fictif par rôle (DEC-012).
 *
 * Les mots de passe ne sont jamais écrits dans le dépôt : ils sont lus dans
 * backend/.env (variables DEMO_*_PASSWORD, vides dans .env.example). Sans
 * variable renseignée, le compte correspondant n'est pas créé. Le seeder ne
 * crée jamais rien en production. Chaque compte doit changer son mot de passe
 * à la première connexion (DEC-012).
 */
class DemoUsersSeeder extends Seeder
{
    /**
     * @return list<array{username: string, name: string, role: string, env: string}>
     */
    public static function accounts(): array
    {
        return [
            ['username' => 'admin', 'name' => 'Administrateur', 'role' => 'admin', 'env' => 'DEMO_ADMIN_PASSWORD'],
            ['username' => 'gerant', 'name' => 'Gérant', 'role' => 'manager', 'env' => 'DEMO_MANAGER_PASSWORD'],
            ['username' => 'reception', 'name' => 'Réceptionniste', 'role' => 'reception', 'env' => 'DEMO_RECEPTION_PASSWORD'],
            ['username' => 'serveur', 'name' => 'Serveur', 'role' => 'waiter', 'env' => 'DEMO_WAITER_PASSWORD'],
            ['username' => 'bar', 'name' => 'Responsable bar', 'role' => 'bar_manager', 'env' => 'DEMO_BAR_MANAGER_PASSWORD'],
            ['username' => 'cuisine', 'name' => 'Responsable cuisine', 'role' => 'kitchen_manager', 'env' => 'DEMO_KITCHEN_MANAGER_PASSWORD'],
        ];
    }

    public function run(): void
    {
        if (app()->environment('production')) {
            $this->command?->warn('Comptes de démonstration ignorés en production.');

            return;
        }

        foreach (self::accounts() as $account) {
            $password = env($account['env']);

            if (! is_string($password) || $password === '') {
                $this->command?->warn(
                    "Compte de démonstration « {$account['username']} » ignoré : {$account['env']} n'est pas renseigné dans backend/.env.",
                );

                continue;
            }

            $user = User::query()->updateOrCreate(
                ['username' => $account['username']],
                [
                    'name' => $account['name'],
                    'email' => null,
                    'password' => $password,
                    'is_active' => true,
                    'must_change_password' => true,
                ],
            );

            $role = Role::query()->where('code', $account['role'])->first();

            if ($role instanceof Role) {
                $user->roles()->sync([$role->getKey()]);
            }
        }
    }
}
