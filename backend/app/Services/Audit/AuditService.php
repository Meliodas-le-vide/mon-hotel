<?php

namespace App\Services\Audit;

use App\Models\AuditLog;
use App\Models\User;
use Carbon\CarbonImmutable;

/**
 * Écrit les entrées du journal d'audit (DEC-013, §18).
 *
 * Chaque entrée porte l'utilisateur responsable (ou l'identifiant tenté), la
 * date UTC, l'adresse IP, l'agent utilisateur et l'identifiant de requête.
 * Les clés sensibles (mot de passe, jeton, cookie, session) sont retirées
 * avant l'enregistrement, par précaution en plus des valeurs choisies par
 * les appelants.
 */
class AuditService
{
    /**
     * Clés qui ne doivent jamais être enregistrées (§13.1, DEC-013).
     *
     * @var list<string>
     */
    private const FORBIDDEN_KEYS = [
        'password',
        'password_confirmation',
        'current_password',
        'new_password',
        'token',
        'access_token',
        'remember_token',
        'csrf_token',
        'xsrf_token',
        'cookie',
        'cookies',
        'session',
        'session_id',
    ];

    /**
     * @param  array<string, mixed>  $oldValues
     * @param  array<string, mixed>  $newValues
     */
    public function log(
        string $action,
        ?string $entity = null,
        int|string|null $entityId = null,
        array $oldValues = [],
        array $newValues = [],
        ?User $actor = null,
        ?string $actorUsername = null,
    ): AuditLog {
        $request = app()->bound('request') ? request() : null;
        $resolved = $request?->user();
        $actor ??= $resolved instanceof User ? $resolved : null;

        return AuditLog::create([
            'user_id' => $actor?->getKey(),
            'actor_username' => $actorUsername ?? $actor?->username,
            'action' => $action,
            'entity' => $entity,
            'entity_id' => $entityId === null ? null : (string) $entityId,
            'old_values' => $this->sanitize($oldValues),
            'new_values' => $this->sanitize($newValues),
            'ip_address' => $request?->ip(),
            'user_agent' => $request?->userAgent(),
            'request_id' => $request?->attributes->get('request_id'),
            'created_at' => CarbonImmutable::now('UTC'),
        ]);
    }

    /**
     * Retire récursivement toute clé sensible des valeurs à enregistrer.
     *
     * @param  array<mixed>  $values
     * @return array<mixed>
     */
    private function sanitize(array $values): array
    {
        $clean = [];

        foreach ($values as $key => $value) {
            if (is_string($key) && in_array(strtolower($key), self::FORBIDDEN_KEYS, true)) {
                continue;
            }

            $clean[$key] = is_array($value) ? $this->sanitize($value) : $value;
        }

        return $clean;
    }
}
