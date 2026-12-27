<?php

namespace App\Services\Reservations;

use App\Enums\ReservationStatus;
use App\Enums\RoomOperationalStatus;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\RoomRate;
use Carbon\CarbonImmutable;
use Illuminate\Validation\ValidationException;

/**
 * Disponibilité des chambres (cahier des charges §5.5, §15.3 ; DEC-021).
 *
 * Deux réservations bloquantes (confirmée, arrivée) ne peuvent pas se
 * chevaucher sur une même chambre : la période est [arrivée, départ[, le
 * départ d'une réservation peut donc coïncider avec l'arrivée d'une autre.
 * Une chambre en maintenance ne peut pas être réservée pour une arrivée le
 * jour même ; pour une date future, un avertissement est renvoyé.
 */
class AvailabilityService
{
    public const MAINTENANCE_TODAY_MESSAGE = "Chambre en maintenance : réservation impossible pour une arrivée aujourd'hui.";

    public const MAINTENANCE_FUTURE_MESSAGE = "Chambre en maintenance : elle devra être remise en service avant l'arrivée.";

    /** Convertit une date reçue dans le fuseau métier de l'application. */
    public function normalize(mixed $value): CarbonImmutable
    {
        return CarbonImmutable::parse((string) $value)->setTimezone((string) config('app.timezone'));
    }

    /** L'arrivée tombe-t-elle le jour même (date métier) ? */
    public function arrivalIsToday(CarbonImmutable $arrival): bool
    {
        return $arrival->isSameDay(CarbonImmutable::now((string) config('app.timezone')));
    }

    /** Existe-t-il une réservation bloquante qui chevauche [arrivée, départ[ ? */
    public function conflictingReservationExists(
        int $roomId,
        CarbonImmutable $arrival,
        CarbonImmutable $departure,
        ?int $ignoreReservationId = null,
    ): bool {
        return Reservation::query()
            ->where('room_id', $roomId)
            ->whereIn('status', ReservationStatus::blockingValues())
            ->when(
                $ignoreReservationId !== null,
                fn ($query) => $query->whereKeyNot($ignoreReservationId),
            )
            ->where('expected_arrival_at', '<', $departure)
            ->where('expected_departure_at', '>', $arrival)
            ->exists();
    }

    /** Refuse une réservation sur une chambre en maintenance pour le jour même. */
    public function guardMaintenanceSameDay(Room $room, CarbonImmutable $arrival): void
    {
        if ($this->isMaintenanceBlocked($room, $arrival)) {
            throw ValidationException::withMessages(['room_id' => self::MAINTENANCE_TODAY_MESSAGE]);
        }
    }

    /**
     * Avertissements liés à la chambre pour une arrivée donnée.
     *
     * @return list<string>
     */
    public function warnings(Room $room, CarbonImmutable $arrival): array
    {
        if ($room->operational_status !== RoomOperationalStatus::EnMaintenance) {
            return [];
        }

        return [
            $this->arrivalIsToday($arrival)
                ? self::MAINTENANCE_TODAY_MESSAGE
                : self::MAINTENANCE_FUTURE_MESSAGE,
        ];
    }

    /**
     * Disponibilité de toutes les chambres actives sur [arrivée, départ[.
     *
     * @return list<array<string, mixed>>
     */
    public function availabilityForPeriod(CarbonImmutable $arrival, CarbonImmutable $departure): array
    {
        $rooms = Room::query()
            ->where('is_active', true)
            ->with('category.rates')
            ->orderBy('id')
            ->get();

        /** @var list<int> $blockedRoomIds */
        $blockedRoomIds = Reservation::query()
            ->whereIn('status', ReservationStatus::blockingValues())
            ->where('expected_arrival_at', '<', $departure)
            ->where('expected_departure_at', '>', $arrival)
            ->pluck('room_id')
            ->map(fn ($id): int => (int) $id)
            ->unique()
            ->values()
            ->all();

        return $rooms
            ->map(function (Room $room) use ($arrival, $blockedRoomIds): array {
                $maintenanceBlocked = $this->isMaintenanceBlocked($room, $arrival);
                $conflict = in_array($room->id, $blockedRoomIds, true);
                $nightRate = $room->category->rates->firstWhere('rate_type', RoomRate::NIGHT);
                $warning = match (true) {
                    $maintenanceBlocked => self::MAINTENANCE_TODAY_MESSAGE,
                    $room->operational_status === RoomOperationalStatus::EnMaintenance => self::MAINTENANCE_FUTURE_MESSAGE,
                    default => null,
                };

                return [
                    'id' => $room->id,
                    'name' => $room->name,
                    'category' => [
                        'code' => $room->category->code,
                        'name' => $room->category->name,
                    ],
                    'floor_or_area' => $room->floor_or_area,
                    'operational_status' => $room->operational_status->value,
                    'operational_status_label' => $room->operational_status->label(),
                    'night_rate' => $nightRate instanceof RoomRate ? $nightRate->amount : null,
                    'available' => ! $conflict && ! $maintenanceBlocked,
                    'warning' => $warning,
                ];
            })
            ->values()
            ->all();
    }

    private function isMaintenanceBlocked(Room $room, CarbonImmutable $arrival): bool
    {
        return $room->operational_status === RoomOperationalStatus::EnMaintenance
            && $this->arrivalIsToday($arrival);
    }
}
