<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

/**
 * Création d'une fiche client (DEC-021) : nom et téléphone obligatoires ;
 * prénom, e-mail, adresse, pièce d'identité et notes facultatifs.
 */
class StoreClientRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $this->merge(self::normalizedInput($this->all()));
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'last_name' => ['required', 'string', 'max:100'],
            'phone' => ['required', 'string', 'max:30'],
            'first_name' => ['nullable', 'string', 'max:100'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:255'],
            'identity_document_type' => ['nullable', 'string', 'max:50'],
            'identity_document_number' => ['nullable', 'string', 'max:50'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * Nettoyage commun aux créations et modifications de fiche client.
     *
     * @param  array<string, mixed>  $input
     * @return array<string, mixed>
     */
    public static function normalizedInput(array $input): array
    {
        $data = [];

        foreach (array_keys($input) as $key) {
            if (! is_string($key)) {
                continue;
            }

            if ($key === 'notes') {
                $value = isset($input[$key]) ? trim((string) $input[$key]) : null;
                $data[$key] = $value === '' || $value === null ? null : $value;

                continue;
            }

            if (in_array($key, ['first_name', 'last_name', 'phone', 'email', 'address', 'identity_document_type', 'identity_document_number'], true)) {
                $value = trim((string) ($input[$key] ?? ''));
                $required = in_array($key, ['last_name', 'phone'], true);
                $data[$key] = $value === '' && ! $required ? null : $value;
            }
        }

        return $data;
    }
}
