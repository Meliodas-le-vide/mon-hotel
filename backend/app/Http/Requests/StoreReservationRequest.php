<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Création d'une réservation (DEC-021) : une chambre, date et heure
 * obligatoires, arrivée non passée, départ postérieur à l'arrivée.
 */
class StoreReservationRequest extends FormRequest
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
            'client_id' => ['required', 'integer', 'exists:clients,id'],
            'room_id' => ['required', 'integer', 'exists:rooms,id'],
            'expected_arrival_at' => ['required', 'date', 'after_or_equal:now'],
            'expected_departure_at' => ['required', 'date', 'after:expected_arrival_at'],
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
            'expected_departure_at.after' => "La date de départ doit être postérieure à la date d'arrivée.",
        ];
    }
}
