<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Modification d'une réservation (DEC-021) : client, chambre, dates/heures,
 * notes. La cohérence arrivée/départ et la disponibilité sont revérifiées
 * par le service avec les valeurs existantes.
 */
class UpdateReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('notes')) {
            $notes = trim((string) $this->input('notes'));
            $this->merge(['notes' => $notes === '' ? null : $notes]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'client_id' => ['sometimes', 'required', 'integer', 'exists:clients,id'],
            'room_id' => ['sometimes', 'required', 'integer', 'exists:rooms,id'],
            'expected_arrival_at' => ['sometimes', 'required', 'date', 'after_or_equal:now'],
            'expected_departure_at' => ['sometimes', 'required', 'date'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:1000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'expected_arrival_at.after_or_equal' => "La date d'arrivée ne peut pas être dans le passé.",
        ];
    }
}
