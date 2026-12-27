<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Audit\AuditService;

/**
 * « Mon profil » (DEC-021) : l'utilisateur connecté modifie son e-mail et son
 * téléphone ; le nom et les rôles restent en lecture seule. Toute session
 * active avec mot de passe à jour peut utiliser cette route (aucune
 * permission particulière).
 */
class ProfileController extends Controller
{
    public function update(UpdateProfileRequest $request, AuditService $audit): UserResource
    {
        /** @var User $user */
        $user = $request->user();

        $before = ['email' => $user->email, 'phone' => $user->phone];

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        $user->fill(array_intersect_key($data, array_flip(['email', 'phone'])));
        $user->save();

        $after = ['email' => $user->email, 'phone' => $user->phone];

        if ($before !== $after) {
            $audit->log('user.profile_updated', 'user', $user->id, $before, $after, $user);
        }

        return new UserResource($user->load('roles.permissions'));
    }
}
