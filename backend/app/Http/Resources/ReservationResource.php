<?php

namespace App\Http\Resources;

use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Reservation
 */
class ReservationResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'reference' => $this->reference,
            'status' => $this->status->value,
            'status_label' => $this->status->label(),
            'client' => [
                'id' => $this->client->id,
                'full_name' => $this->client->fullName(),
                'first_name' => $this->client->first_name,
                'last_name' => $this->client->last_name,
                'phone' => $this->client->phone,
            ],
            'room' => [
                'id' => $this->room->id,
                'name' => $this->room->name,
                'category' => [
                    'code' => $this->room->category->code,
                    'name' => $this->room->category->name,
                ],
            ],
            'expected_arrival_at' => $this->expected_arrival_at->toIso8601String(),
            'expected_departure_at' => $this->expected_departure_at->toIso8601String(),
            'estimated_amount' => $this->estimated_amount,
            'notes' => $this->notes,
            'created_by' => $this->created_by === null ? null : [
                'id' => $this->created_by,
                'name' => $this->creator?->name,
                'username' => $this->creator?->username,
            ],
            'cancelled_at' => $this->cancelled_at?->toIso8601String(),
            'cancellation_reason' => $this->cancellation_reason,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
