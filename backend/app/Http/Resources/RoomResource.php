<?php

namespace App\Http\Resources;

use App\Models\Room;
use App\Models\RoomRate;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Room
 */
class RoomResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $category = $this->category;
        $nightRate = $category === null ? null : $category->rates->firstWhere('rate_type', RoomRate::NIGHT);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'category' => $category === null ? null : [
                'id' => $category->id,
                'code' => $category->code,
                'name' => $category->name,
            ],
            'floor_or_area' => $this->floor_or_area,
            'description' => $this->description,
            'operational_status' => $this->operational_status->value,
            'operational_status_label' => $this->operational_status->label(),
            'is_active' => $this->is_active,
            'night_rate' => $nightRate?->amount,
        ];
    }
}
