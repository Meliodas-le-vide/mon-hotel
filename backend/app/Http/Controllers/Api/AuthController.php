<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\LoginRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Services\Audit\AuditService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Connexion / déconnexion / utilisateur courant (DEC-005, DEC-012).
 *
 * Authentification par cookie de session Sanctum : le SPA appelle
 * `/sanctum/csrf-cookie` puis `POST /api/login`.
 */
class AuthController extends Controller
{
    /** Nombre d'échecs autorisés par identifiant + IP sur une minute (DEC-012). */
    private const MAX_ATTEMPTS = 5;

    private const DECAY_SECONDS = 60;

    public function login(LoginRequest $request, AuditService $audit): JsonResponse
    {
        $username = Str::lower(trim((string) $request->validated('username')));
        $throttleKey = 'login:'.$username.'|'.$request->ip();

        if (RateLimiter::tooManyAttempts($throttleKey, self::MAX_ATTEMPTS)) {
            $seconds = RateLimiter::availableIn($throttleKey);

            return response()->json([
                'message' => 'Trop de tentatives de connexion. Veuillez réessayer dans quelques instants.',
            ], 429)->header('Retry-After', (string) $seconds);
        }

        $user = User::query()->where('username', $username)->first();
        $password = (string) $request->validated('password');

        if (! $user instanceof User || ! Hash::check($password, $user->password)) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);

            $audit->log('auth.login_failed', 'user', $user?->id, [], [
                'username' => $username,
                'reason' => 'invalid_credentials',
            ], null, $username);

            throw ValidationException::withMessages([
                'username' => 'Identifiant ou mot de passe incorrect.',
            ]);
        }

        if (! $user->is_active) {
            RateLimiter::hit($throttleKey, self::DECAY_SECONDS);

            $audit->log('auth.login_failed', 'user', $user->id, [], [
                'username' => $username,
                'reason' => 'account_disabled',
            ], null, $username);

            return response()->json([
                'message' => 'Ce compte est désactivé. Contactez un administrateur.',
            ], 403);
        }

        RateLimiter::clear($throttleKey);

        Auth::guard('web')->login($user);

        if ($request->hasSession()) {
            $request->session()->regenerate();
        }

        $audit->log('auth.login', 'user', $user->id, [], ['username' => $user->username], $user);

        return response()->json([
            'user' => new UserResource($user->load('roles.permissions')),
        ]);
    }

    public function logout(Request $request, AuditService $audit): Response
    {
        $user = $request->user();

        if ($user instanceof User) {
            $audit->log('auth.logout', 'user', $user->id, [], ['username' => $user->username], $user);
        }

        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->noContent();
    }

    public function me(Request $request): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        return response()->json([
            'user' => new UserResource($user->load('roles.permissions')),
        ]);
    }
}
