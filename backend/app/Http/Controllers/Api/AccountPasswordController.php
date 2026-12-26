<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ChangeOwnPasswordRequest;
use App\Models\User;
use App\Services\Audit\AuditService;
use Illuminate\Http\Response;

/**
 * Changement du mot de passe de l'utilisateur connecté (DEC-012).
 * Accessible même lorsque `must_change_password` est actif.
 */
class AccountPasswordController extends Controller
{
    public function update(ChangeOwnPasswordRequest $request, AuditService $audit): Response
    {
        /** @var User $user */
        $user = $request->user();

        $user->forceFill([
            'password' => (string) $request->validated('password'),
            'must_change_password' => false,
        ])->save();

        // Aucune valeur de mot de passe n'est enregistrée dans l'audit (DEC-013).
        $audit->log(
            'user.password_changed',
            'user',
            $user->id,
            ['must_change_password' => true],
            ['must_change_password' => false],
            $user,
        );

        return response()->noContent();
    }
}
