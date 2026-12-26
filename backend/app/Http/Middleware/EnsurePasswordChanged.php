<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Tant que le mot de passe temporaire n'a pas été changé, seuls les routes de
 * session (/api/me, /api/logout) et de changement de mot de passe restent
 * accessibles (DEC-012, §2.2).
 */
class EnsurePasswordChanged
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User && $user->must_change_password) {
            return response()->json([
                'message' => "Vous devez d'abord changer votre mot de passe.",
                'code' => 'password_change_required',
            ], 403);
        }

        return $next($request);
    }
}
