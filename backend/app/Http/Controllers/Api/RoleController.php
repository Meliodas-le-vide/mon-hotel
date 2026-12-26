<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateRolePermissionsRequest;
use App\Http\Resources\RoleResource;
use App\Models\Role;
use App\Models\User;
use App\Services\Accounts\RolePermissionService;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Rôles fixes et matrice de permissions — réservés à la permission
 * `roles.manage` (administrateur uniquement, DEC-012).
 */
class RoleController extends Controller
{
    public function __construct(private readonly RolePermissionService $rolePermissions) {}

    public function index(): AnonymousResourceCollection
    {
        return RoleResource::collection(
            Role::query()->with('permissions')->orderBy('id')->get(),
        );
    }

    public function updatePermissions(UpdateRolePermissionsRequest $request, Role $role): RoleResource
    {
        /** @var User $actor */
        $actor = $request->user();

        $permissions = $request->validated('permissions');

        /** @var list<string> $codes */
        $codes = array_values(array_map('strval', is_array($permissions) ? $permissions : []));

        return new RoleResource($this->rolePermissions->updatePermissions($role, $codes, $actor));
    }
}
