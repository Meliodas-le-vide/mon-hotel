<?php

namespace Tests\Feature;

use App\Enums\ReservationStatus;
use App\Enums\RoomOperationalStatus;
use App\Models\Client;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use App\Services\Reservations\AvailabilityService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Disponibilité des chambres et liste des réservations (lot 3, DEC-021).
 */
class ReservationAvailabilityApiTest extends TestCase
{
    use RefreshDatabase;

    private User $reception;

    private Client $client;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
        $this->seedRoomCatalog();
        $this->travelTo(CarbonImmutable::parse('2026-12-27 10:00:00', (string) config('app.timezone')));

        $this->reception = $this->createUser(['reception'], ['username' => 'reception']);
        $this->client = Client::create([
            'first_name' => 'Awa',
            'last_name' => 'Kouassi',
            'phone' => '+2250700000001',
        ]);
    }

    private function actingAsReception(): void
    {
        Sanctum::actingAs($this->reception);
    }

    private function room(string $name): Room
    {
        return Room::query()->where('name', $name)->firstOrFail();
    }

    private function availabilityUrl(string $arrival, string $departure): string
    {
        return '/api/availability?arrival='.rawurlencode($arrival).'&departure='.rawurlencode($departure);
    }

    public function test_la_disponibilite_signale_les_conflits_les_chambres_inactives_et_la_maintenance(): void
    {
        $this->actingAsReception();
        $katiola = $this->room('Katiola');
        $divo = $this->room('Divo');
        $yakro = $this->room('Yakro');

        $this->postJson('/api/reservations', [
            'client_id' => $this->client->id,
            'room_id' => $katiola->id,
            'expected_arrival_at' => '2026-12-28 22:00:00',
            'expected_departure_at' => '2026-12-29 12:00:00',
        ])->assertCreated();

        $divo->forceFill(['operational_status' => RoomOperationalStatus::EnMaintenance])->save();
        $yakro->forceFill(['is_active' => false])->save();

        $response = $this->getJson($this->availabilityUrl('2026-12-28 22:00:00', '2026-12-29 12:00:00'));
        $response->assertOk();

        /** @var array<string, array<string, mixed>> $items */
        $items = collect($response->json('data'))->keyBy('name')->all();

        $this->assertCount(19, $items);
        $this->assertArrayNotHasKey('Yakro', $items);

        $this->assertFalse($items['Katiola']['available']);
        $this->assertNull($items['Katiola']['warning']);

        $this->assertTrue($items['Divo']['available']);
        $this->assertSame(AvailabilityService::MAINTENANCE_FUTURE_MESSAGE, $items['Divo']['warning']);

        $this->assertTrue($items['Ebimpé']['available']);
        $this->assertSame(15000, $items['Ebimpé']['night_rate']);
        $this->assertSame('En haut', $items['Ebimpé']['category']['name']);

        // Arrivée le jour même : une chambre en maintenance est indisponible.
        $today = $this->getJson($this->availabilityUrl('2026-12-27 22:00:00', '2026-12-28 12:00:00'));
        $today->assertOk();
        /** @var array<string, array<string, mixed>> $todayItems */
        $todayItems = collect($today->json('data'))->keyBy('name')->all();
        $this->assertTrue($todayItems['Katiola']['available']);
        $this->assertFalse($todayItems['Divo']['available']);
        $this->assertSame(AvailabilityService::MAINTENANCE_TODAY_MESSAGE, $todayItems['Divo']['warning']);

        // Une réservation annulée ne bloque plus la chambre.
        Reservation::query()
            ->where('room_id', $katiola->id)
            ->update(['status' => ReservationStatus::Annulee->value]);

        $after = $this->getJson($this->availabilityUrl('2026-12-28 22:00:00', '2026-12-29 12:00:00'));
        $after->assertOk();
        /** @var array<string, array<string, mixed>> $afterItems */
        $afterItems = collect($after->json('data'))->keyBy('name')->all();
        $this->assertTrue($afterItems['Katiola']['available']);
    }

    public function test_les_parametres_de_disponibilite_sont_valides(): void
    {
        $this->actingAsReception();

        $this->getJson($this->availabilityUrl('2026-12-29 12:00:00', '2026-12-28 12:00:00'))
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'departure' => "La date de départ doit être postérieure à la date d'arrivée.",
            ]);

        $this->getJson('/api/availability')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['arrival', 'departure']);
    }

    public function test_la_liste_des_reservations_filtre_et_recherche(): void
    {
        $this->actingAsReception();
        $koffi = Client::create(['last_name' => 'Koffi', 'phone' => '+2250700000009']);

        $first = $this->postJson('/api/reservations', [
            'client_id' => $this->client->id,
            'room_id' => $this->room('Katiola')->id,
            'expected_arrival_at' => '2026-12-28 22:00:00',
            'expected_departure_at' => '2026-12-29 12:00:00',
        ])->assertCreated();
        $second = $this->postJson('/api/reservations', [
            'client_id' => $koffi->id,
            'room_id' => $this->room('Daloa')->id,
            'expected_arrival_at' => '2026-12-30 10:00:00',
            'expected_departure_at' => '2026-12-30 13:00:00',
        ])->assertCreated();
        $third = $this->postJson('/api/reservations', [
            'client_id' => $this->client->id,
            'room_id' => $this->room('Ebimpé')->id,
            'expected_arrival_at' => '2027-01-02 22:00:00',
            'expected_departure_at' => '2027-01-03 12:00:00',
        ])->assertCreated();

        $this->assertSame('RES-2026-0001', $first->json('data.reference'));
        $this->assertSame('RES-2026-0002', $second->json('data.reference'));
        $this->assertSame('RES-2026-0003', $third->json('data.reference'));

        $this->postJson('/api/reservations/'.$second->json('data.id').'/cancel')->assertOk();

        $this->getJson('/api/reservations')->assertOk()->assertJsonCount(3, 'data');

        $this->getJson('/api/reservations?status=annulee')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.reference', 'RES-2026-0002');

        $this->getJson('/api/reservations?status=confirmee')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('meta.total', 2)
            ->assertJsonPath('meta.per_page', 15);

        $this->getJson('/api/reservations?room_id='.$this->room('Katiola')->id)
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.reference', 'RES-2026-0001');

        $this->getJson('/api/reservations?client_id='.$this->client->id)
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/reservations?search=0003')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.reference', 'RES-2026-0003');

        $this->getJson('/api/reservations?search=Koffi')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.client.full_name', 'Koffi');

        // Période (chevauchement) : du 29/12 au 31/12 → la réservation du 28-29/12
        // et celle du 30/12, pas celle de janvier.
        $this->getJson('/api/reservations?from=2026-12-29&to=2026-12-31')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.reference', 'RES-2026-0002')
            ->assertJsonPath('data.1.reference', 'RES-2026-0001');
    }
}
