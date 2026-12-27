<?php

namespace App\Http\Resources;

use App\Models\Client;
use App\Models\Reservation;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Client
 */
class ClientResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'first_name' => $this->first_name,
            'last_name' => $this->last_name,
            'full_name' => $this->fullName(),
            'phone' => $this->phone,
            'email' => $this->email,
            'address' => $this->address,
            'identity_document_type' => $this->identity_document_type,
            'identity_document_number' => $this->identity_document_number,
            'notes' => $this->notes,
            'reservations_count' => (int) ($this->reservations_count ?? 0),
            'reservations' => $this->whenLoaded(
                'reservations',
                fn (): array => $this->reservations
                    ->map(
                        fn (Reservation $reservation): array => (new ReservationResource($reservation))
                            ->resolve($request),
                    )
                    ->values()
                    ->all(),
            ),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
