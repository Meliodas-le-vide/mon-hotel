<?php

namespace App\Models;

use App\Enums\ReservationStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * Réservation d'une chambre (cahier des charges §5.5, §15.3 ; DEC-021) :
 * une réservation porte sur une seule chambre, elle bloque la chambre dès sa
 * création (statut `confirmee`) et n'est jamais supprimée (annulation
 * conservée avec auteur, date et motif).
 *
 * @property int $id
 * @property int $client_id
 * @property int $room_id
 * @property string $reference
 * @property Carbon $expected_arrival_at
 * @property Carbon $expected_departure_at
 * @property ReservationStatus $status
 * @property int|null $estimated_amount
 * @property string|null $notes
 * @property int|null $created_by
 * @property Carbon|null $cancelled_at
 * @property int|null $cancelled_by
 * @property string|null $cancellation_reason
 * @property-read Client $client
 * @property-read Room $room
 * @property-read User|null $creator
 */
#[Fillable(['client_id', 'room_id', 'reference', 'expected_arrival_at', 'expected_departure_at', 'status', 'estimated_amount', 'notes', 'created_by', 'cancelled_at', 'cancelled_by', 'cancellation_reason'])]
class Reservation extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'expected_arrival_at' => 'datetime',
            'expected_departure_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'status' => ReservationStatus::class,
            'estimated_amount' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Client, $this>
     */
    public function client(): BelongsTo
    {
        return $this->belongsTo(Client::class);
    }

    /**
     * @return BelongsTo<Room, $this>
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
