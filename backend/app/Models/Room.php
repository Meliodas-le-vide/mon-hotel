<?php

namespace App\Models;

use App\Enums\RoomOperationalStatus;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Chambre de l'établissement (DEC-015) : identifiée par un nom unique
 * (accents et apostrophes respectés), rattachée à une catégorie, avec un état
 * opérationnel parmi Libre, Occupée, À nettoyer, En maintenance.
 *
 * @property int $id
 * @property int $room_category_id
 * @property string $name
 * @property string $floor_or_area
 * @property string|null $description
 * @property RoomOperationalStatus $operational_status
 * @property bool $is_active
 * @property-read RoomCategory $category
 */
#[Fillable(['room_category_id', 'name', 'floor_or_area', 'description', 'operational_status', 'is_active'])]
class Room extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'operational_status' => RoomOperationalStatus::class,
            'is_active' => 'boolean',
        ];
    }

    /**
     * @return BelongsTo<RoomCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(RoomCategory::class, 'room_category_id');
    }

    /**
     * Réservations de la chambre (disponibilité, lot 3 — DEC-021).
     *
     * @return HasMany<Reservation, $this>
     */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }
}
