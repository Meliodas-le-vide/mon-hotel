<?php

namespace App\Http\Resources;

use App\Models\Role;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class UserResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'username' => $this->username,
            'email' => $this->email,
            'phone' => $this->phone,
            'is_active' => $this->is_active,
            'must_change_password' => $this->must_change_password,
            'roles' => $this->whenLoaded(
                'roles',
                fn (): array => $this->roles
                    ->map(fn (Role $role): array => ['code' => $role->code, 'label' => $role->label])
                    ->values()
                    ->all(),
            ),
            'permissions' => $this->whenLoaded('roles', fn (): array => $this->permissionCodes()),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
