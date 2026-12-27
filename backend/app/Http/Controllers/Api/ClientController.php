<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListClientsRequest;
use App\Http\Requests\StoreClientRequest;
use App\Http\Requests\UpdateClientRequest;
use App\Http\Resources\ClientResource;
use App\Models\Client;
use App\Models\User;
use App\Services\Clients\ClientService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

/**
 * Fiches clients (lot 3, DEC-021) — permission `clients.manage`
 * (administrateur, gérant, réceptionniste). Aucune suppression : l'historique
 * des réservations et séjours reste attaché au client (§5.4).
 */
class ClientController extends Controller
{
    public function __construct(private readonly ClientService $clients) {}

    public function index(ListClientsRequest $request): AnonymousResourceCollection
    {
        $search = $request->validated('search');

        $clients = Client::query()
            ->withCount('reservations')
            ->when(is_string($search) && $search !== '', function ($query) use ($search): void {
                $query->where(function ($sub) use ($search): void {
                    $sub->where('last_name', 'like', '%'.$search.'%')
                        ->orWhere('first_name', 'like', '%'.$search.'%')
                        ->orWhere('phone', 'like', '%'.$search.'%');
                });
            })
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->orderBy('id')
            ->paginate(15)
            ->withQueryString();

        return ClientResource::collection($clients);
    }

    public function store(StoreClientRequest $request): JsonResponse
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return (new ClientResource($this->clients->create($data, $actor)))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Client $client): ClientResource
    {
        $client->load([
            'reservations' => fn ($query) => $query
                ->with(['room.category', 'creator'])
                ->orderByDesc('expected_arrival_at')
                ->orderByDesc('id'),
        ]);
        $client->loadCount('reservations');

        return new ClientResource($client);
    }

    public function update(UpdateClientRequest $request, Client $client): ClientResource
    {
        /** @var User $actor */
        $actor = $request->user();

        /** @var array<string, mixed> $data */
        $data = $request->validated();

        return new ClientResource($this->clients->update($client, $data, $actor));
    }
}
