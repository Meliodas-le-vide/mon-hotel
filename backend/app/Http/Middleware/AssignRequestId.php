<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Symfony\Component\HttpFoundation\Response;

/**
 * Associe un identifiant de requête à chaque appel API (DEC-013, §18) :
 * il est renvoyé dans l'en-tête `X-Request-Id` et enregistré dans le journal
 * d'audit pour faciliter le diagnostic.
 */
class AssignRequestId
{
    public function handle(Request $request, Closure $next): Response
    {
        $header = $request->headers->get('X-Request-Id');

        $requestId = is_string($header) && preg_match('/^[A-Za-z0-9._-]{8,64}$/', $header) === 1
            ? $header
            : (string) Str::uuid();

        $request->attributes->set('request_id', $requestId);

        $response = $next($request);
        $response->headers->set('X-Request-Id', $requestId);

        return $response;
    }
}
