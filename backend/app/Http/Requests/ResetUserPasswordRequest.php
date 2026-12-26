<?php

namespace App\Http\Requests;

use App\Models\User;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Password;

/**
 * Réinitialisation du mot de passe d'un compte par l'administrateur.
 * Le compte devra changer ce mot de passe à sa prochaine connexion (DEC-012).
 */
class ResetUserPasswordRequest extends FormRequest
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
            'password' => ['required', 'string', 'confirmed', Password::min(User::PASSWORD_MIN_LENGTH)],
        ];
    }
}
