<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // Pour une modification partielle, un champ obligatoire laissé vide
        // doit déclencher l'erreur « obligatoire » plutôt que devenir nul.
        $data = [];

        foreach (StoreClientRequest::normalizedInput($this->all()) as $key => $value) {
            $data[$key] = $value;
        }

        if ($this->has('last_name') && trim((string) $this->input('last_name')) === '') {
            $data['last_name'] = '';
        }
        if ($this->has('phone') && trim((string) $this->input('phone')) === '') {
            $data['phone'] = '';
        }

        $this->merge($data);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'last_name' => ['sometimes', 'required', 'string', 'max:100'],
            'phone' => ['sometimes', 'required', 'string', 'max:30'],
            'first_name' => ['sometimes', 'nullable', 'string', 'max:100'],
            'email' => ['sometimes', 'nullable', 'email', 'max:255'],
            'address' => ['sometimes', 'nullable', 'string', 'max:255'],
            'identity_document_type' => ['sometimes', 'nullable', 'string', 'max:50'],
            'identity_document_number' => ['sometimes', 'nullable', 'string', 'max:50'],
            'notes' => ['sometimes', 'nullable', 'string', 'max:2000'],
        ];
    }
}
