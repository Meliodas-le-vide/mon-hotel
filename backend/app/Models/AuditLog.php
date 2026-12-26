<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use LogicException;

/**
 * Entrée du journal d'audit (DEC-013, §18).
 *
 * Le journal est en lecture seule : aucune mise à jour ni suppression n'est
 * possible, y compris par le code applicatif. Il ne contient jamais de mot de
 * passe, de jeton, de cookie ni d'identifiant de session.
 *
 * @property int $id
 * @property int|null $user_id
 * @property string|null $actor_username
 * @property string $action
 * @property string|null $entity
 * @property string|null $entity_id
 * @property array<string, mixed>|null $old_values
 * @property array<string, mixed>|null $new_values
 * @property string|null $ip_address
 * @property string|null $user_agent
 * @property string|null $request_id
 * @property Carbon|null $created_at
 */
#[Fillable([
    'user_id',
    'actor_username',
    'action',
    'entity',
    'entity_id',
    'old_values',
    'new_values',
    'ip_address',
    'user_agent',
    'request_id',
    'created_at',
])]
class AuditLog extends Model
{
    public $timestamps = false;

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
            'created_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::updating(function (): never {
            throw new LogicException("Le journal d'audit est en lecture seule.");
        });

        static::deleting(function (): never {
            throw new LogicException("Le journal d'audit est en lecture seule.");
        });
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
