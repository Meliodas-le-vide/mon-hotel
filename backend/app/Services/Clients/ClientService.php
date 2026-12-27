<?php

namespace App\Services\Clients;

use App\Models\Client;
use App\Models\User;
use App\Services\Audit\AuditService;
use Illuminate\Support\Facades\DB;

/**
 * Fiches clients du lot 3 (cahier des charges §5.4 ; DEC-021) : création et
 * modification journalisées ; aucune suppression (historique conservé).
 */
class ClientService
{
    /** @var list<string> */
    private const FIELDS = [
        'first_name',
        'last_name',
        'phone',
        'email',
        'address',
        'identity_document_type',
        'identity_document_number',
        'notes',
    ];

    public function __construct(private readonly AuditService $audit) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, User $actor): Client
    {
        return DB::transaction(function () use ($data, $actor): Client {
            $client = Client::create($this->attributes($data));
            $client->loadCount('reservations');

            $this->audit->log('client.created', 'client', $client->id, [], $this->snapshot($client), $actor);

            return $client;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Client $client, array $data, User $actor): Client
    {
        return DB::transaction(function () use ($client, $data, $actor): Client {
            $before = $this->snapshot($client);

            $client->fill($this->attributes($data, $client));
            $client->save();
            $client->loadCount('reservations');

            $after = $this->snapshot($client);

            if ($before !== $after) {
                $this->audit->log('client.updated', 'client', $client->id, $before, $after, $actor);
            }

            return $client;
        });
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data, ?Client $existing = null): array
    {
        $attributes = [];

        foreach (self::FIELDS as $field) {
            if ($existing === null || array_key_exists($field, $data)) {
                $attributes[$field] = $data[$field] ?? null;
            }
        }

        return $attributes;
    }

    /**
     * @return array<string, mixed>
     */
    private function snapshot(Client $client): array
    {
        return [
            'first_name' => $client->first_name,
            'last_name' => $client->last_name,
            'phone' => $client->phone,
            'email' => $client->email,
            'address' => $client->address,
            'identity_document_type' => $client->identity_document_type,
            'identity_document_number' => $client->identity_document_number,
            'notes' => $client->notes,
        ];
    }
}
