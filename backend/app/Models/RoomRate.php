<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Tarif d'une catégorie de chambre (grille §5.3, DEC-015).
 * Les montants sont en FCFA.
 */
#[Fillable(['room_category_id', 'rate_type', 'label', 'duration_value', 'duration_unit', 'amount', 'valid_from', 'valid_until'])]
class RoomRate extends Model
{
    /** Formule « Nuit » (tarif de référence affiché par chambre). */
    public const NIGHT = 'nuit';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'duration_value' => 'integer',
            'amount' => 'integer',
            'valid_from' => 'date',
            'valid_until' => 'date',
        ];
    }

    /**
     * @return BelongsTo<RoomCategory, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(RoomCategory::class, 'room_category_id');
    }
}
