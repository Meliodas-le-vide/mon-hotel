<?php

namespace App\Services\Reservations;

use App\Enums\ReservationStatus;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\RoomRate;
use App\Models\User;
use App\Services\Audit\AuditService;
use Carbon\CarbonImmutable;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;

/**
 * Réservations du lot 3 (DEC-021) : création, modification, annulation et
 * marquage manuel de non-présentation. Une réservation porte sur une seule
 * chambre ; elle bloque la chambre dès sa création ; elle n'est jamais
 * supprimée (annulation conservée avec auteur, date et motif).
 */
class ReservationService
{
    public const CONFLICT_MESSAGE = "Cette chambre n'est pas disponible sur la période choisie.";

    public const INVALID_DEPARTURE_MESSAGE = "La date de départ doit être postérieure à la date d'arrivée.";

    /** Convention de la formule « Nuit » (DEC-021) : 22h → 12h le lendemain. */
    public const NIGHT_ARRIVAL_TIME = '22:00';

    public const NIGHT_DEPARTURE_TIME = '12:00';

    public function __construct(
        private readonly AuditService $audit,
        private readonly AvailabilityService $availability,
    ) {}

    /**
     * @param  array{client_id: int, room_id: int, expected_arrival_at: string, expected_departure_at: string, notes?: string|null}  $data
     */
    public function create(array $data, User $actor): Reservation
    {
        $arrival = $this->availability->normalize($data['expected_arrival_at']);
        $departure = $this->availability->normalize($data['expected_departure_at']);

        return DB::transaction(function () use ($data, $arrival, $departure, $actor): Reservation {
            if (! $departure->greaterThan($arrival)) {
                throw ValidationException::withMessages([
                    'expected_departure_at' => self::INVALID_DEPARTURE_MESSAGE,
                ]);
            }

            $room = Room::query()->lockForUpdate()->findOrFail((int) $data['room_id']);
            $this->availability->guardMaintenanceSameDay($room, $arrival);

            if ($this->availability->conflictingReservationExists($room->id, $arrival, $departure)) {
                throw ValidationException::withMessages(['room_id' => self::CONFLICT_MESSAGE]);
            }

            $reservation = $this->createWithUniqueReference([
                'client_id' => (int) $data['client_id'],
                'room_id' => $room->id,
                'expected_arrival_at' => $arrival,
                'expected_departure_at' => $departure,
                'status' => ReservationStatus::Confirmee,
                'estimated_amount' => $this->estimateNightAmount($room, $arrival, $departure),
                'notes' => $data['notes'] ?? null,
                'created_by' => $actor->id,
            ]);

            $reservation->load(['client', 'room.category', 'creator']);
            $this->audit->log(
                'reservation.created',
                'reservation',
                $reservation->id,
                [],
                $this->snapshot($reservation),
                $actor,
            );

            return $reservation;
        });
    }

    /**
     * Montant estimé indicatif (DEC-021) : calculé uniquement pour la formule
     * « Nuit » (arrivée 22:00, départ 12:00 à partir du lendemain) = tarif
     * Nuit de la catégorie × nombre de nuits ; sinon nul (« à calculer »).
     */
    private function estimateNightAmount(Room $room, CarbonImmutable $arrival, CarbonImmutable $departure): ?int
    {
        $room->loadMissing('category.rates');

        $nightRate = $room->category->rates->firstWhere('rate_type', RoomRate::NIGHT);

        if (! $nightRate instanceof RoomRate) {
            return null;
        }

        if (
            $arrival->format('H:i') !== self::NIGHT_ARRIVAL_TIME
            || $departure->format('H:i') !== self::NIGHT_DEPARTURE_TIME
        ) {
            return null;
        }

        $nights = (int) $arrival->startOfDay()->diffInDays($departure->startOfDay());

        return $nights > 0 ? $nights * $nightRate->amount : null;
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    private function createWithUniqueReference(array $attributes): Reservation
    {
        $year = CarbonImmutable::now((string) config('app.timezone'))->format('Y');
        $base = (int) Reservation::query()->where('reference', 'like', 'RES-'.$year.'-%')->count();

        for ($attempt = 1; $attempt <= 5; $attempt++) {
            try {
                return Reservation::create($attributes + [
                    'reference' => sprintf('RES-%s-%04d', $year, $base + $attempt),
                ]);
            } catch (QueryException $exception) {
                if ($attempt === 5) {
                    throw $exception;
                }
            }
        }

        throw new RuntimeException('Référence de réservation impossible à générer.');
    }

    /**
     * @param  array{client_id?: int, room_id?: int, expected_arrival_at?: string, expected_departure_at?: string, notes?: string|null}  $data
     */
    public function update(Reservation $reservation, array $data, User $actor): Reservation
    {
        return DB::transaction(function () use ($reservation, $data, $actor): Reservation {
            $fresh = Reservation::query()->lockForUpdate()->findOrFail($reservation->getKey());

            if ($fresh->status !== ReservationStatus::Confirmee) {
                throw ValidationException::withMessages([
                    'status' => 'Seule une réservation confirmée peut être modifiée.',
                ]);
            }

            $before = $this->snapshot($fresh->load(['client', 'room']));

            $arrival = array_key_exists('expected_arrival_at', $data)
                ? $this->availability->normalize($data['expected_arrival_at'])
                : $fresh->expected_arrival_at->toImmutable();
            $departure = array_key_exists('expected_departure_at', $data)
                ? $this->availability->normalize($data['expected_departure_at'])
                : $fresh->expected_departure_at->toImmutable();

            if (! $departure->greaterThan($arrival)) {
                throw ValidationException::withMessages([
                    'expected_departure_at' => self::INVALID_DEPARTURE_MESSAGE,
                ]);
            }

            $roomId = array_key_exists('room_id', $data) ? (int) $data['room_id'] : $fresh->room_id;

            $rooms = Room::query()
                ->whereKey(array_values(array_unique([$fresh->room_id, $roomId])))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');
            $room = $rooms->get($roomId);

            if (! $room instanceof Room) {
                throw ValidationException::withMessages(['room_id' => "La chambre choisie n'existe pas."]);
            }

            $this->availability->guardMaintenanceSameDay($room, $arrival);

            if ($this->availability->conflictingReservationExists($roomId, $arrival, $departure, $fresh->id)) {
                throw ValidationException::withMessages(['room_id' => self::CONFLICT_MESSAGE]);
            }

            if (array_key_exists('client_id', $data)) {
                $fresh->client_id = (int) $data['client_id'];
            }
            if (array_key_exists('notes', $data)) {
                $fresh->notes = $data['notes'];
            }
            $fresh->room_id = $roomId;
            $fresh->expected_arrival_at = $arrival;
            $fresh->expected_departure_at = $departure;
            $fresh->estimated_amount = $this->estimateNightAmount($room, $arrival, $departure);
            $fresh->save();
            $fresh->load(['client', 'room', 'creator']);

            $after = $this->snapshot($fresh);

            if ($before !== $after) {
                $this->audit->log('reservation.updated', 'reservation', $fresh->id, $before, $after, $actor);
            }

            return $fresh;
        });
    }

    /** Annulation sans frais (DEC-021) : la ligne est conservée pour l'historique. */
    public function cancel(Reservation $reservation, ?string $reason, User $actor): Reservation
    {
        return DB::transaction(function () use ($reservation, $reason, $actor): Reservation {
            $fresh = Reservation::query()->lockForUpdate()->findOrFail($reservation->getKey());

            if ($fresh->status === ReservationStatus::Annulee) {
                throw ValidationException::withMessages(['status' => 'Cette réservation est déjà annulée.']);
            }

            if ($fresh->status !== ReservationStatus::Confirmee) {
                throw ValidationException::withMessages([
                    'status' => 'Seule une réservation confirmée peut être annulée.',
                ]);
            }

            $fresh->fill([
                'status' => ReservationStatus::Annulee,
                'cancelled_at' => CarbonImmutable::now((string) config('app.timezone')),
                'cancelled_by' => $actor->id,
                'cancellation_reason' => $reason,
            ])->save();

            $this->audit->log(
                'reservation.cancelled',
                'reservation',
                $fresh->id,
                ['status' => ReservationStatus::Confirmee->value],
                [
                    'status' => ReservationStatus::Annulee->value,
                    'cancellation_reason' => $reason,
                ],
                $actor,
            );

            return $fresh->load(['client', 'room', 'creator']);
        });
    }

    /** Non-présentation marquée à la main par la réception (DEC-021). */
    public function markNoShow(Reservation $reservation, User $actor): Reservation
    {
        return DB::transaction(function () use ($reservation, $actor): Reservation {
            $fresh = Reservation::query()->lockForUpdate()->findOrFail($reservation->getKey());

            if ($fresh->status !== ReservationStatus::Confirmee) {
                throw ValidationException::withMessages([
                    'status' => 'Seule une réservation confirmée peut être marquée non présentée.',
                ]);
            }

            $fresh->forceFill(['status' => ReservationStatus::NonPresentee])->save();

            $this->audit->log(
                'reservation.no_show',
                'reservation',
                $fresh->id,
                ['status' => ReservationStatus::Confirmee->value],
                ['status' => ReservationStatus::NonPresentee->value],
                $actor,
            );

            return $fresh->load(['client', 'room', 'creator']);
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function snapshot(Reservation $reservation): array
    {
        $reservation->loadMissing(['client', 'room']);

        return [
            'client_id' => $reservation->client_id,
            'client' => $reservation->client->fullName(),
            'room_id' => $reservation->room_id,
            'room' => $reservation->room->name,
            'expected_arrival_at' => $reservation->expected_arrival_at->toIso8601String(),
            'expected_departure_at' => $reservation->expected_departure_at->toIso8601String(),
            'estimated_amount' => $reservation->estimated_amount,
            'notes' => $reservation->notes,
        ];
    }
}
