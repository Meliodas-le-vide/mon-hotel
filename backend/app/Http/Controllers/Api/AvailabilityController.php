<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\AvailabilityRequest;
use App\Services\Reservations\AvailabilityService;
use Illuminate\Http\JsonResponse;

/**
 * Disponibilité des chambres actives sur une période [arrivée, départ[
 * (lot 3, DEC-021) — permission `reservations.manage`. Chaque chambre est
 * renvoyée avec `available` et un éventuel `warning` (maintenance).
 */
class AvailabilityController extends Controller
{
    public function __construct(private readonly AvailabilityService $availability) {}

    public function index(AvailabilityRequest $request): JsonResponse
    {
        $arrival = $this->availability->normalize($request->validated('arrival'));
        $departure = $this->availability->normalize($request->validated('departure'));

        return response()->json([
            'data' => $this->availability->availabilityForPeriod($arrival, $departure),
            'meta' => [
                'arrival' => $arrival->toIso8601String(),
                'departure' => $departure->toIso8601String(),
            ],
        ]);
    }
}
