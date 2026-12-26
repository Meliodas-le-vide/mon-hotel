<?php

namespace App\Http\Requests;

use App\Enums\RoomOperationalStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Changement d'état opérationnel d'une chambre — permission `rooms.status`
 * (DEC-016). La valeur « occupee » passe la validation d'énumération mais est
 * refusée par le service avec un message explicite (état non manuel).
 */
class ChangeRoomStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', Rule::enum(RoomOperationalStatus::class)],
        ];
    }
}
