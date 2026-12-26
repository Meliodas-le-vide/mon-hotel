<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Validator;

/**
 * Changement du mot de passe de l'utilisateur connecté (DEC-012).
 */
class ChangeOwnPasswordRequest extends FormRequest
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
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'confirmed', Password::min(User::PASSWORD_MIN_LENGTH)],
        ];
    }

    /**
     * @return list<callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $user = $this->user();

                if (! $user instanceof User) {
                    return;
                }

                $current = (string) $this->input('current_password');

                if ($current !== '' && ! Hash::check($current, $user->password)) {
                    $validator->errors()->add('current_password', 'Le mot de passe actuel est incorrect.');
                }
            },
        ];
    }
}
