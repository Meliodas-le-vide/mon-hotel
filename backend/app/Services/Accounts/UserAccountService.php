<?php

namespace App\Services\Accounts;

use App\Models\Role;
use App\Models\User;
use App\Services\Audit\AuditService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Gestion des comptes utilisateurs (DEC-012).
 *
 * Règles appliquées ici : mot de passe temporaire avec changement obligatoire,
 * garde-fous contre l'auto-désactivation et contre la perte du dernier
 * administrateur actif, révocation des sessions à la désactivation et à la
 * réinitialisation d'un mot de passe, journalisation des actions sensibles.
 */
class UserAccountService
{
    public function __construct(private readonly AuditService $audit) {}

    /**
     * @param  array{name: string, username: string, email?: string|null, password: string, roles?: list<string>, is_active?: bool}  $data
     */
    public function create(array $data, User $actor): User
    {
        return DB::transaction(function () use ($data, $actor): User {
            $user = User::create([
                'name' => $data['name'],
                'username' => $data['username'],
                'email' => $data['email'] ?? null,
                'password' => $data['password'],
                'is_active' => $data['is_active'] ?? true,
                'must_change_password' => true,
            ]);

            $user->roles()->sync($this->resolveRoleIds($data['roles'] ?? []));
            $user->load('roles.permissions');

            $this->audit->log('user.created', 'user', $user->id, [], $this->snapshot($user), $actor);

            return $user;
        });
    }

    /**
     * @param  array{name?: string, username?: string, email?: string|null, roles?: list<string>}  $data
     */
    public function update(User $user, array $data, User $actor): User
    {
        return DB::transaction(function () use ($user, $data, $actor): User {
            $before = $this->snapshot($user);

            if (array_key_exists('roles', $data)) {
                $roleCodes = $data['roles'] ?? [];
                $this->guardAdminRoleRemoval($user, $roleCodes);
                $user->roles()->sync($this->resolveRoleIds($roleCodes));
            }

            $user->fill(array_intersect_key($data, array_flip(['name', 'username', 'email'])));
            $user->save();
            $user->load('roles.permissions');

            $after = $this->snapshot($user);

            if ($before !== $after) {
                $this->audit->log('user.updated', 'user', $user->id, $before, $after, $actor);
            }

            return $user;
        });
    }

    public function activate(User $user, User $actor): User
    {
        return DB::transaction(function () use ($user, $actor): User {
            if (! $user->is_active) {
                $user->forceFill(['is_active' => true])->save();

                $this->audit->log(
                    'user.activated',
                    'user',
                    $user->id,
                    ['is_active' => false],
                    ['is_active' => true],
                    $actor,
                );
            }

            return $user->load('roles.permissions');
        });
    }

    public function deactivate(User $user, User $actor): User
    {
        return DB::transaction(function () use ($user, $actor): User {
            $this->guardDeactivation($user, $actor);

            if ($user->is_active) {
                $user->forceFill(['is_active' => false])->save();
                $this->deleteSessions($user);

                $this->audit->log(
                    'user.deactivated',
                    'user',
                    $user->id,
                    ['is_active' => true],
                    ['is_active' => false],
                    $actor,
                );
            }

            return $user->load('roles.permissions');
        });
    }

    public function resetPassword(User $user, string $password, User $actor): User
    {
        return DB::transaction(function () use ($user, $password, $actor): User {
            $user->forceFill([
                'password' => $password,
                'must_change_password' => true,
            ])->save();

            $this->deleteSessions($user);

            // Aucune valeur de mot de passe n'est enregistrée (DEC-013).
            $this->audit->log(
                'user.password_reset',
                'user',
                $user->id,
                ['must_change_password' => false],
                ['must_change_password' => true],
                $actor,
            );

            return $user->load('roles.permissions');
        });
    }

    private function guardDeactivation(User $user, User $actor): void
    {
        if ($user->is($actor)) {
            throw ValidationException::withMessages([
                'account' => 'Vous ne pouvez pas désactiver votre propre compte.',
            ]);
        }

        if ($user->is_active && $user->hasRole(Role::ADMIN_CODE) && $this->otherActiveAdminCount($user) === 0) {
            throw ValidationException::withMessages([
                'account' => 'Impossible de désactiver le dernier administrateur actif.',
            ]);
        }
    }

    /**
     * @param  list<string>  $newRoleCodes
     */
    private function guardAdminRoleRemoval(User $user, array $newRoleCodes): void
    {
        if (! $user->is_active || ! $user->hasRole(Role::ADMIN_CODE)) {
            return;
        }

        if (in_array(Role::ADMIN_CODE, $newRoleCodes, true)) {
            return;
        }

        if ($this->otherActiveAdminCount($user) === 0) {
            throw ValidationException::withMessages([
                'roles' => 'Impossible de retirer le rôle administrateur au dernier administrateur actif.',
            ]);
        }
    }

    /**
     * Nombre d'administrateurs actifs autres que $excluded.
     */
    private function otherActiveAdminCount(User $excluded): int
    {
        return User::query()
            ->where('is_active', true)
            ->whereKeyNot($excluded->getKey())
            ->whereHas('roles', fn ($query) => $query->where('code', Role::ADMIN_CODE))
            ->count();
    }

    /**
     * @param  list<string>  $codes
     * @return list<int>
     */
    private function resolveRoleIds(array $codes): array
    {
        $codes = array_values(array_unique($codes));

        if ($codes === []) {
            return [];
        }

        $roles = Role::query()->whereIn('code', $codes)->get();

        if ($roles->count() !== count($codes)) {
            throw ValidationException::withMessages([
                'roles' => 'Un ou plusieurs rôles sont inconnus.',
            ]);
        }

        return $roles->pluck('id')->all();
    }

    /**
     * @return array<string, mixed>
     */
    private function snapshot(User $user): array
    {
        $user->loadMissing('roles');

        return [
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'is_active' => $user->is_active,
            'must_change_password' => $user->must_change_password,
            'roles' => $user->roles->pluck('code')->sort()->values()->all(),
        ];
    }

    private function deleteSessions(User $user): void
    {
        DB::table('sessions')->where('user_id', $user->getKey())->delete();
    }
}
