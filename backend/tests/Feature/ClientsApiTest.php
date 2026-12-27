<?php

namespace Tests\Feature;

use App\Enums\ReservationStatus;
use App\Models\AuditLog;
use App\Models\Client;
use App\Models\Reservation;
use App\Models\Room;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Fiches clients du lot 3 (DEC-021, §5.4) : permission `clients.manage`.
 */
class ClientsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
    }

    private function actingAsRole(string $role): void
    {
        $user = $this->createUser([$role], ['username' => $role.'_user']);
        Sanctum::actingAs($user);
    }

    public function test_la_reception_cree_un_client_avec_les_champs_obligatoires_et_audit(): void
    {
        $this->actingAsRole('reception');

        $response = $this->postJson('/api/clients', [
            'last_name' => 'Kouassi',
            'phone' => '+225 07 07 07 07 07',
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.last_name', 'Kouassi');
        $response->assertJsonPath('data.full_name', 'Kouassi');
        $response->assertJsonPath('data.phone', '+225 07 07 07 07 07');
        $response->assertJsonPath('data.email', null);
        $response->assertJsonPath('data.reservations_count', 0);
        $this->assertNotNull($response->json('data.created_at'));

        $this->assertSame(1, Client::query()->count());

        $log = AuditLog::query()->where('action', 'client.created')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->new_values);
        $this->assertSame('Kouassi', $log->new_values['last_name']);
        $this->assertSame('+225 07 07 07 07 07', $log->new_values['phone']);
    }

    public function test_les_champs_facultatifs_du_client_sont_enregistres(): void
    {
        $this->actingAsRole('reception');

        $this->postJson('/api/clients', [
            'first_name' => 'Awa',
            'last_name' => 'Kouassi',
            'phone' => '+2250700000001',
            'email' => 'awa.kouassi@example.test',
            'address' => 'Bouaké, quartier Commerce',
            'identity_document_type' => 'CNI',
            'identity_document_number' => 'CI-123456789',
            'notes' => 'Cliente habituelle',
        ])
            ->assertCreated()
            ->assertJsonPath('data.first_name', 'Awa')
            ->assertJsonPath('data.full_name', 'Awa Kouassi')
            ->assertJsonPath('data.email', 'awa.kouassi@example.test')
            ->assertJsonPath('data.address', 'Bouaké, quartier Commerce')
            ->assertJsonPath('data.identity_document_type', 'CNI')
            ->assertJsonPath('data.identity_document_number', 'CI-123456789')
            ->assertJsonPath('data.notes', 'Cliente habituelle');
    }

    public function test_le_nom_et_le_telephone_sont_obligatoires_et_l_email_valide(): void
    {
        $this->actingAsRole('reception');

        $this->postJson('/api/clients', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'last_name' => 'Le champ nom est obligatoire.',
                'phone' => 'Le champ téléphone est obligatoire.',
            ]);

        $this->postJson('/api/clients', [
            'last_name' => 'Kouassi',
            'phone' => '0102030405',
            'email' => 'pas-un-email',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $this->assertSame(0, Client::query()->count());
    }

    public function test_la_modification_d_un_client_est_auditee(): void
    {
        $this->actingAsRole('reception');

        $client = Client::create(['last_name' => 'Koffi', 'phone' => '+2250700000002']);

        $this->patchJson('/api/clients/'.$client->id, [
            'first_name' => 'Yao',
            'phone' => '+2250700000003',
            'notes' => 'Préfère une chambre en bas',
        ])
            ->assertOk()
            ->assertJsonPath('data.first_name', 'Yao')
            ->assertJsonPath('data.phone', '+2250700000003')
            ->assertJsonPath('data.notes', 'Préfère une chambre en bas');

        $log = AuditLog::query()->where('action', 'client.updated')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('+2250700000002', $log->old_values['phone']);
        $this->assertSame('+2250700000003', $log->new_values['phone']);

        $this->patchJson('/api/clients/'.$client->id, ['last_name' => ''])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['last_name']);
    }

    public function test_la_recherche_et_la_liste_des_clients_avec_nombre_de_reservations(): void
    {
        $this->seedRoomCatalog();
        $this->actingAsRole('reception');

        $kouassi = Client::create([
            'first_name' => 'Awa',
            'last_name' => 'Kouassi',
            'phone' => '+2250700000001',
        ]);
        Client::create(['last_name' => 'Koffi', 'phone' => '+2250700000009']);

        Reservation::create([
            'client_id' => $kouassi->id,
            'room_id' => Room::query()->where('name', 'Katiola')->value('id'),
            'reference' => 'RES-2026-9001',
            'expected_arrival_at' => '2026-12-28 22:00:00',
            'expected_departure_at' => '2026-12-29 12:00:00',
            'status' => ReservationStatus::Confirmee,
        ]);

        $this->getJson('/api/clients')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.last_name', 'Koffi')
            ->assertJsonPath('data.1.last_name', 'Kouassi')
            ->assertJsonPath('data.1.reservations_count', 1);

        $this->getJson('/api/clients?search=Kouassi')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.full_name', 'Awa Kouassi');

        $this->getJson('/api/clients?search=0700000009')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.last_name', 'Koffi');

        $this->getJson('/api/clients/'.$kouassi->id)
            ->assertOk()
            ->assertJsonPath('data.reservations_count', 1)
            ->assertJsonPath('data.reservations.0.reference', 'RES-2026-9001')
            ->assertJsonPath('data.reservations.0.status', 'confirmee')
            ->assertJsonPath('data.reservations.0.room.name', 'Katiola');
    }

    public function test_les_profils_sans_clients_manage_recoivent_403(): void
    {
        $client = Client::create(['last_name' => 'Koffi', 'phone' => '+2250700000002']);

        foreach (['waiter', 'bar_manager', 'kitchen_manager'] as $role) {
            $user = $this->createUser([$role], ['username' => 'compte_'.$role]);
            Sanctum::actingAs($user);

            $this->getJson('/api/clients')->assertStatus(403);
            $this->postJson('/api/clients', ['last_name' => 'Test', 'phone' => '0102030405'])
                ->assertStatus(403);
            $this->getJson('/api/clients/'.$client->id)->assertStatus(403);
            $this->patchJson('/api/clients/'.$client->id, ['phone' => '0199999999'])
                ->assertStatus(403);
        }
    }

    public function test_la_liste_des_clients_exige_une_authentification(): void
    {
        $this->getJson('/api/clients')->assertStatus(401);
    }
}
