<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * « Mon profil » (DEC-021) : l'utilisateur modifie lui-même son e-mail et son
 * téléphone ; le nom et les rôles sont en lecture seule (refusés s'ils sont
 * envoyés).
 */
class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $data = [];

        if ($this->has('email')) {
            $data['email'] = $this->filled('email') ? trim((string) $this->input('email')) : null;
        }

        if ($this->has('phone')) {
            $data['phone'] = $this->filled('phone') ? trim((string) $this->input('phone')) : null;
        }

        $this->merge($data);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var User $user */
        $user = $this->user();

        return [
            'email' => [
                'sometimes',
                'nullable',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->getKey()),
            ],
            'phone' => ['sometimes', 'nullable', 'string', 'max:30'],
            'name' => ['prohibited'],
            'roles' => ['prohibited'],
        ];
    }
}
