<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListAuditLogsRequest;
use App\Http\Resources\AuditLogResource;
use App\Models\AuditLog;
use Carbon\CarbonImmutable;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Consultation du journal d'audit en lecture seule (DEC-013) — réservée aux
 * porteurs de la permission `audit.view` (administrateur et gérant).
 */
class AuditLogController extends Controller
{
    public function index(ListAuditLogsRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $logs = AuditLog::query()
            ->with('user')
            ->when($filters['user'] ?? null, fn ($query, $userId) => $query->where('user_id', $userId))
            ->when($filters['action'] ?? null, fn ($query, $action) => $query->where('action', $action))
            ->when(
                $filters['from'] ?? null,
                fn ($query, $from) => $query->where(
                    'created_at',
                    '>=',
                    CarbonImmutable::parse((string) $from)->startOfDay()->utc(),
                ),
            )
            ->when(
                $filters['to'] ?? null,
                fn ($query, $to) => $query->where(
                    'created_at',
                    '<=',
                    CarbonImmutable::parse((string) $to)->endOfDay()->utc(),
                ),
            )
            ->orderByDesc('id')
            ->paginate(25)
            ->withQueryString();

        return AuditLogResource::collection($logs);
    }
}
