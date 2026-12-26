<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/**
 * Permission granulaire (cahier des charges §2.3) : les contrôleurs et
 * politiques vérifient des codes, jamais des noms de rôles.
 */
#[Fillable(['code', 'label', 'module'])]
class Permission extends Model
{
    public const ROOMS_VIEW = 'rooms.view';

    public const ROOMS_MANAGE = 'rooms.manage';

    public const ROOMS_STATUS = 'rooms.status';

    public const USERS_MANAGE = 'users.manage';

    public const ROLES_MANAGE = 'roles.manage';

    public const AUDIT_VIEW = 'audit.view';

    public const RESTAURANT_ORDERS_IMPUTE = 'restaurant.orders.impute';

    /**
     * Le rôle administrateur doit toujours conserver ces permissions
     * (garde-fou contre l'enfermement, complément de DEC-012).
     *
     * @var list<string>
     */
    public const REQUIRED_FOR_ADMIN = [self::USERS_MANAGE, self::ROLES_MANAGE];

    /**
     * @return BelongsToMany<Role, $this>
     */
    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'role_permission');
    }
}
