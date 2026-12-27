<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\CancelReservationRequest;
use App\Http\Requests\ListReservationsRequest;
use App\Http\Requests\StoreReservationRequest;
use App\Http\Requests\UpdateReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Models\User;
use App\Services\Reservations\AvailabilityService;
use App\Services\Reservations\ReservationService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Réservations (lot 3, DEC-021) — permission `reservations.manage`
 * (administrateur, gérant, réceptionniste).
 */
class ReservationController extends Controller
{
    public function __construct(
        private readonly ReservationService $reservations,
        private readonly AvailabilityService $availability,
    ) {}

    public function index(ListReservationsRequest $request): AnonymousResourceCollection
    {
        $filters = $request->validated();

        $reservations = Reservation::query()
            ->with(['client', 'room.category', 'creator'])
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['room_id'] ?? null, fn ($query, $roomId) => $query->where('room_id', (int) $roomId))
            ->when($filters['client_id'] ?? null, fn ($query, $clientId) => $query->where('client_id', (int) $clientId))
            ->when($filters['search'] ?? null, function ($query, $search): void {
                $term = '%'.(string) $search.'%';

                $query->where(function ($sub) use ($term): void {
                    $sub->where('reference', 'like', $term)
                        ->orWhereHas('client', fn ($clientQuery) => $clientQuery
                            ->where('last_name', 'like', $term)
                            ->orWhere('first_name', 'like', $term)
                            ->orWhere('phone', 'like', $term));
                });
            })
            ->when(
                $filters['from'] ?? null,
                fn ($query, $from) => $query->where(
                    'expected_departure_at',
                    '>=',
                    CarbonImmutable::parse((string) $from)->startOfDay(),
                ),
            )
            ->when(
                $filters['to'] ?? null,
                fn ($query, $to) => $query->where(
                    'expected_arrival_at',
                    '<=',
                    CarbonImmutable::parse((string) $to)->endOfDay(),
                ),
            )
            ->orderByDesc('expected_arrival_at')
            ->orderByDesc('id')
            ->paginate(15)
            ->withQueryString();

        return ReservationResource::collection($reservations);
    }

    public function store(StoreReservationRequest $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return $this->respond($this->reservations->create($data, $actor), 201);
    }

    public function show(Reservation $reservation): JsonResponse
    {
        return $this->respond($reservation->load(['client', 'room.category', 'creator']));
    }

    public function update(UpdateReservationRequest $request, Reservation $reservation): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return $this->respond($this->reservations->update($reservation, $data, $actor));
    }

    public function cancel(CancelReservationRequest $request, Reservation $reservation): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        $reason = $request->validated('reason');

        return $this->respond(
            $this->reservations->cancel($reservation, is_string($reason) ? $reason : null, $actor),
        );
    }

    public function markNoShow(Request $request, Reservation $reservation): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        return $this->respond($this->reservations->markNoShow($reservation, $actor));
    }

    /**
     * Réponse commune : la réservation et les avertissements de la chambre
     * (ex. chambre en maintenance pour une arrivée future — DEC-021).
     */
    private function respond(Reservation $reservation, int $status = 200): JsonResponse
    {
        $reservation->loadMissing(['client', 'room.category', 'creator']);
        $warnings = $this->availability->warnings(
            $reservation->room,
            $reservation->expected_arrival_at->toImmutable(),
        );

        return (new ReservationResource($reservation))
            ->additional(['warnings' => $warnings])
            ->response()
            ->setStatusCode($status);
    }
}
