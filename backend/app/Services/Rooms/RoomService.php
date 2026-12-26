<?php

namespace App\Services\Rooms;

use App\Enums\RoomOperationalStatus;
use App\Models\Room;
use App\Models\User;
use App\Services\Audit\AuditService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Modification d'une chambre et changement d'état opérationnel
 * (DEC-015, DEC-016).
 *
 * Règles appliquées ici :
 * - l'état « Occupée » ne se choisit jamais à la main (il viendra du check-in, lot 4) ;
 * - une chambre actuellement « Occupée » ne peut pas changer d'état manuellement ;
 * - chaque modification réelle est journalisée dans l'audit (§18).
 */
class RoomService
{
    public function __construct(private readonly AuditService $audit) {}

    /**
     * @param  array{name?: string, room_category_id?: int, floor_or_area?: string, description?: string|null, is_active?: bool}  $data
     */
    public function update(Room $room, array $data, User $actor): Room
    {
        return DB::transaction(function () use ($room, $data, $actor): Room {
            $before = $this->snapshot($room);

            $room->fill($data);
            $room->save();
            $room->load('category.rates');

            $after = $this->snapshot($room);

            if ($before !== $after) {
                $this->audit->log('room.updated', 'room', $room->getKey(), $before, $after, $actor);
            }

            return $room;
        });
    }

    public function changeStatus(Room $room, RoomOperationalStatus $status, User $actor): Room
    {
        return DB::transaction(function () use ($room, $status, $actor): Room {
            if ($status === RoomOperationalStatus::Occupee) {
                throw ValidationException::withMessages([
                    'status' => "L'état « Occupée » ne peut pas être choisi manuellement : il provient du check-in (lot 4).",
                ]);
            }

            $current = $room->operational_status;

            if ($current === RoomOperationalStatus::Occupee) {
                throw ValidationException::withMessages([
                    'status' => "Une chambre occupée ne peut pas changer d'état manuellement : son état sera mis à jour par les opérations de séjour.",
                ]);
            }

            if ($current === $status) {
                return $room->load('category.rates');
            }

            $room->forceFill(['operational_status' => $status])->save();

            $this->audit->log(
                'room.status_updated',
                'room',
                $room->getKey(),
                ['operational_status' => $current->value],
                ['operational_status' => $status->value],
                $actor,
            );

            return $room->load('category.rates');
        });
    }

    /**
     * @return array<string, mixed>
     */
    private function snapshot(Room $room): array
    {
        $room->loadMissing('category');

        return [
            'name' => $room->name,
            'category' => $room->category->code,
            'floor_or_area' => $room->floor_or_area,
            'description' => $room->description,
            'is_active' => $room->is_active,
        ];
    }
}
