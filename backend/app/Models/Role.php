<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * Rôle fixe de l'application (DEC-012) : admin, manager, reception, waiter,
 * bar_manager, kitchen_manager. Aucun rôle personnalisé.
 */
#[Fillable(['code', 'label', 'description'])]
class Role extends Model
{
    public const ADMIN_CODE = 'admin';

    public const BAR_MANAGER_CODE = 'bar_manager';

    /**
     * @return BelongsToMany<Permission, $this>
     */
    public function permissions(): BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'role_permission');
    }

    /**
     * @return BelongsToMany<User, $this>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_role');
    }
}
