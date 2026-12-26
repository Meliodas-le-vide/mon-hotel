<?php

namespace App\Http\Requests;

use App\Models\Room;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Modification d'une chambre (nom, catégorie, zone, description, activation)
 * — permission `rooms.manage` (DEC-016).
 */
class UpdateRoomRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $data = [];

        if ($this->has('name')) {
            $data['name'] = trim((string) $this->input('name'));
        }

        if ($this->has('floor_or_area')) {
            $data['floor_or_area'] = trim((string) $this->input('floor_or_area'));
        }

        if ($this->has('description')) {
            $data['description'] = $this->filled('description')
                ? trim((string) $this->input('description'))
                : null;
        }

        $this->merge($data);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var Room $room */
        $room = $this->route('room');

        return [
            'name' => [
                'sometimes',
                'required',
                'string',
                'max:100',
                Rule::unique('rooms', 'name')->ignore($room->getKey()),
            ],
            'room_category_id' => ['sometimes', 'integer', 'exists:room_categories,id'],
            'floor_or_area' => ['sometimes', 'required', 'string', 'max:50'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ];
    }
}
