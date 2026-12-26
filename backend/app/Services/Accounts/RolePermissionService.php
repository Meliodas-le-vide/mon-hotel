<?php

namespace App\Services\Accounts;

use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use App\Services\Audit\AuditService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Modification des permissions d'un rôle (DEC-012 : rôles fixes, l'administrateur
 * coche ou décoche les permissions).
 */
class RolePermissionService
{
    public function __construct(private readonly AuditService $audit) {}

    /**
     * @param  list<string>  $permissionCodes
     */
    public function updatePermissions(Role $role, array $permissionCodes, User $actor): Role
    {
        return DB::transaction(function () use ($role, $permissionCodes, $actor): Role {
            $codes = array_values(array_unique($permissionCodes));
            $permissions = Permission::query()->whereIn('code', $codes)->get();

            if ($permissions->count() !== count($codes)) {
                throw ValidationException::withMessages([
                    'permissions' => 'Une ou plusieurs permissions sont inconnues.',
                ]);
            }

            $this->guardAdminRole($role, $codes);

            $old = $role->permissions()->pluck('code')->sort()->values()->all();

            $role->permissions()->sync($permissions->pluck('id')->all());
            $role->load('permissions');

            $new = $role->permissions->pluck('code')->sort()->values()->all();

            if ($old !== $new) {
                $this->audit->log(
                    'role.permissions_updated',
                    'role',
                    $role->id,
                    ['permissions' => $old],
                    ['permissions' => $new],
                    $actor,
                );
            }

            return $role;
        });
    }

    /**
     * Garde-fou : le rôle administrateur conserve toujours la gestion des
     * comptes et des rôles (complément de DEC-012, §23.3).
     *
     * @param  list<string>  $codes
     */
    private function guardAdminRole(Role $role, array $codes): void
    {
        if ($role->code !== Role::ADMIN_CODE) {
            return;
        }

        foreach (Permission::REQUIRED_FOR_ADMIN as $required) {
            if (! in_array($required, $codes, true)) {
                throw ValidationException::withMessages([
                    'permissions' => 'Le rôle administrateur doit conserver les permissions « users.manage » et « roles.manage ».',
                ]);
            }
        }
    }
}
