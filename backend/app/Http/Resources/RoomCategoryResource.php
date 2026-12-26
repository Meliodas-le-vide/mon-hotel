<?php

namespace App\Http\Resources;

use App\Models\RoomCategory;
use App\Models\RoomRate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RoomCategory
 */
class RoomCategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $rates = $this->relationLoaded('rates') ? $this->rates : $this->rates()->get();

        return [
            'id' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'description' => $this->description,
            'night_rate' => $rates->firstWhere('rate_type', RoomRate::NIGHT)?->amount,
            'rates' => $rates
                ->map(fn (RoomRate $rate): array => [
                    'rate_type' => $rate->rate_type,
                    'label' => $rate->label,
                    'duration_value' => $rate->duration_value,
                    'duration_unit' => $rate->duration_unit,
                    'amount' => $rate->amount,
                ])
                ->values()
                ->all(),
        ];
    }
}
