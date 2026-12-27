<?php

namespace Tests\Feature;

use App\Enums\ReservationStatus;
use App\Enums\RoomOperationalStatus;
use App\Models\AuditLog;
use App\Models\Client;
use App\Models\Reservation;
use App\Models\Room;
use App\Models\User;
use App\Services\Reservations\AvailabilityService;
use App\Services\Reservations\ReservationService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Réservations du lot 3 (DEC-021) : création, validation des dates/heures,
 * montant estimé (Nuit), chevauchements, maintenance, modification,
 * annulation sans frais, non-présentation, audit et permissions.
 */
class ReservationsApiTest extends TestCase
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

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(string $roomName, string $arrival, string $departure, array $overrides = []): array
    {
        return array_merge([
            'client_id' => $this->client->id,
            'room_id' => $this->room($roomName)->id,
            'expected_arrival_at' => $arrival,
            'expected_departure_at' => $departure,
        ], $overrides);
    }

    public function test_la_reception_cree_une_reservation_de_nuit_avec_montant_estime_et_audit(): void
    {
        $this->actingAsReception();

        $response = $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
            ['notes' => 'Arrivée tardive'],
        ));

        $response->assertCreated();
        $response->assertJsonPath('data.reference', 'RES-2026-0001');
        $response->assertJsonPath('data.status', 'confirmee');
        $response->assertJsonPath('data.status_label', 'Confirmée');
        $response->assertJsonPath('data.room.name', 'Katiola');
        $response->assertJsonPath('data.client.full_name', 'Awa Kouassi');
        $response->assertJsonPath('data.estimated_amount', 10000);
        $response->assertJsonPath('data.notes', 'Arrivée tardive');
        $response->assertJsonPath('data.created_by.username', 'reception');
        $response->assertJsonPath('warnings', []);

        $reservation = Reservation::query()->firstOrFail();
        $this->assertSame(ReservationStatus::Confirmee, $reservation->status);
        $this->assertSame('2026-12-28 22:00:00', $reservation->expected_arrival_at->format('Y-m-d H:i:s'));

        $log = AuditLog::query()->where('action', 'reservation.created')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->new_values);
        $this->assertSame('Katiola', $log->new_values['room']);
        $this->assertSame('Awa Kouassi', $log->new_values['client']);
        $this->assertSame(10000, $log->new_values['estimated_amount']);

        $this->getJson('/api/reservations/'.$reservation->id)
            ->assertOk()
            ->assertJsonPath('data.reference', 'RES-2026-0001')
            ->assertJsonPath('warnings', []);

        // Catégorie 2 (« En haut ») : 15 000 FCFA la nuit, deux nuits.
        $this->postJson('/api/reservations', $this->payload(
            'Ebimpé',
            '2026-12-30 22:00:00',
            '2027-01-01 12:00:00',
        ))
            ->assertCreated()
            ->assertJsonPath('data.reference', 'RES-2026-0002')
            ->assertJsonPath('data.estimated_amount', 30000);
    }

    public function test_le_montant_estime_reste_a_calculer_hors_formule_nuit(): void
    {
        $this->actingAsReception();

        $this->postJson('/api/reservations', $this->payload(
            'Man',
            '2026-12-28 10:00:00',
            '2026-12-28 13:00:00',
        ))
            ->assertCreated()
            ->assertJsonPath('data.estimated_amount', null);

        $this->postJson('/api/reservations', $this->payload(
            'Bouna',
            '2026-12-28 22:00:00',
            '2026-12-29 08:00:00',
        ))
            ->assertCreated()
            ->assertJsonPath('data.estimated_amount', null);
    }

    public function test_les_dates_et_les_references_sont_validees(): void
    {
        $this->actingAsReception();

        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-27 09:00:00',
            '2026-12-27 12:00:00',
        ))
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'expected_arrival_at' => "La date d'arrivée ne peut pas être dans le passé.",
            ]);

        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 12:00:00',
            '2026-12-28 12:00:00',
        ))
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'expected_departure_at' => "La date de départ doit être postérieure à la date d'arrivée.",
            ]);

        $this->postJson('/api/reservations', [])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'client_id',
                'room_id',
                'expected_arrival_at',
                'expected_departure_at',
            ]);

        $this->postJson('/api/reservations', [
            'client_id' => 99999,
            'room_id' => 99999,
            'expected_arrival_at' => '2026-12-28 22:00:00',
            'expected_departure_at' => '2026-12-29 12:00:00',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['client_id', 'room_id']);

        $this->assertSame(0, Reservation::query()->count());
    }

    public function test_une_reservation_chevauchee_est_refusee_et_les_bornes_sont_respectees(): void
    {
        $this->actingAsReception();

        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();

        // Chevauchement avec une réservation bloquante : refus.
        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-29 10:00:00',
            '2026-12-30 10:00:00',
        ))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['room_id' => ReservationService::CONFLICT_MESSAGE]);

        // Le départ d'une réservation peut coïncider avec l'arrivée d'une autre.
        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-29 12:00:00',
            '2026-12-30 10:00:00',
        ))->assertCreated();

        // Même période sur une autre chambre : autorisé.
        $this->postJson('/api/reservations', $this->payload(
            'Yakro',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();
    }

    public function test_la_maintenance_bloque_le_jour_meme_et_avertit_pour_une_date_future(): void
    {
        $this->actingAsReception();

        $divo = $this->room('Divo');
        $divo->forceFill(['operational_status' => RoomOperationalStatus::EnMaintenance])->save();

        $this->postJson('/api/reservations', $this->payload(
            'Divo',
            '2026-12-27 22:00:00',
            '2026-12-28 12:00:00',
        ))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['room_id' => AvailabilityService::MAINTENANCE_TODAY_MESSAGE]);

        $response = $this->postJson('/api/reservations', $this->payload(
            'Divo',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ));

        $response->assertCreated();
        $this->assertSame([AvailabilityService::MAINTENANCE_FUTURE_MESSAGE], $response->json('warnings'));
    }

    public function test_la_modification_reverifie_la_disponibilite_et_est_auditee(): void
    {
        $this->actingAsReception();
        $katiola = $this->room('Katiola');

        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();

        $created = $this->postJson('/api/reservations', $this->payload(
            'Daloa',
            '2026-12-28 22:00:00',
            '2026-12-29 08:00:00',
        ))->assertCreated();
        $id = (int) $created->json('data.id');

        // Déplacement vers une chambre déjà réservée sur la même période : refus.
        $this->patchJson('/api/reservations/'.$id, ['room_id' => $katiola->id])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['room_id' => ReservationService::CONFLICT_MESSAGE]);

        // Déplacement possible en décalant après le départ de l'autre réservation.
        $this->patchJson('/api/reservations/'.$id, [
            'room_id' => $katiola->id,
            'expected_arrival_at' => '2026-12-29 12:00:00',
            'expected_departure_at' => '2026-12-30 12:00:00',
            'notes' => 'Déplacée',
        ])
            ->assertOk()
            ->assertJsonPath('data.room.name', 'Katiola')
            ->assertJsonPath('data.notes', 'Déplacée');

        $log = AuditLog::query()->where('action', 'reservation.updated')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('Daloa', $log->old_values['room']);
        $this->assertSame('Katiola', $log->new_values['room']);
        $this->assertSame('Déplacée', $log->new_values['notes']);

        // Sa propre période ne la bloque pas ; le montant estimé est recalculé.
        $this->patchJson('/api/reservations/'.$id, ['expected_departure_at' => '2026-12-30 14:00:00'])
            ->assertOk()
            ->assertJsonPath('data.estimated_amount', null);

        // Départ antérieur à l'arrivée refusé.
        $this->patchJson('/api/reservations/'.$id, ['expected_departure_at' => '2026-12-29 11:00:00'])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'expected_departure_at' => ReservationService::INVALID_DEPARTURE_MESSAGE,
            ]);
    }

    public function test_l_annulation_conserve_la_ligne_et_libere_la_chambre(): void
    {
        $this->actingAsReception();

        $created = $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();
        $id = (int) $created->json('data.id');

        $this->postJson('/api/reservations/'.$id.'/cancel', ['reason' => 'Client empêché'])
            ->assertOk()
            ->assertJsonPath('data.status', 'annulee')
            ->assertJsonPath('data.status_label', 'Annulée')
            ->assertJsonPath('data.cancellation_reason', 'Client empêché');

        $fresh = Reservation::query()->findOrFail($id);
        $this->assertNotNull($fresh->cancelled_at);
        $this->assertSame($this->reception->id, $fresh->cancelled_by);

        $log = AuditLog::query()->where('action', 'reservation.cancelled')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('confirmee', $log->old_values['status']);
        $this->assertSame('annulee', $log->new_values['status']);
        $this->assertSame('Client empêché', $log->new_values['cancellation_reason']);

        // La ligne est conservée (H06) ; ni nouvelle annulation ni modification.
        $this->assertSame(1, Reservation::query()->count());
        $this->postJson('/api/reservations/'.$id.'/cancel')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status' => 'Cette réservation est déjà annulée.']);
        $this->patchJson('/api/reservations/'.$id, ['notes' => 'Modifiée'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status' => 'Seule une réservation confirmée peut être modifiée.']);

        // La chambre est de nouveau disponible sur la même période ; motif facultatif.
        $second = $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();

        $this->postJson('/api/reservations/'.$second->json('data.id').'/cancel')
            ->assertOk()
            ->assertJsonPath('data.status', 'annulee')
            ->assertJsonPath('data.cancellation_reason', null);
    }

    public function test_la_non_presentation_est_marquee_manuellement(): void
    {
        $this->actingAsReception();

        $created = $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();
        $id = (int) $created->json('data.id');

        $this->postJson('/api/reservations/'.$id.'/no-show')
            ->assertOk()
            ->assertJsonPath('data.status', 'non_presentee')
            ->assertJsonPath('data.status_label', 'Non présentée');

        $log = AuditLog::query()->where('action', 'reservation.no_show')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('confirmee', $log->old_values['status']);
        $this->assertSame('non_presentee', $log->new_values['status']);

        $this->postJson('/api/reservations/'.$id.'/no-show')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status']);

        // Une non-présentation ne bloque plus la chambre.
        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();
    }

    public function test_le_gerant_et_l_administrateur_peuvent_aussi_gerer_les_reservations(): void
    {
        $this->actingAsReception();
        $this->postJson('/api/reservations', $this->payload(
            'Katiola',
            '2026-12-28 22:00:00',
            '2026-12-29 12:00:00',
        ))->assertCreated();

        foreach (['manager' => 'gerant', 'admin' => 'admin_l3'] as $role => $username) {
            Sanctum::actingAs($this->createUser([$role], ['username' => $username]));

            $this->getJson('/api/reservations')->assertOk()->assertJsonCount(1, 'data');
            $this->getJson('/api/clients')->assertOk();
        }
    }

    public function test_les_profils_sans_reservations_manage_recoivent_403(): void
    {
        $payload = $this->payload('Katiola', '2026-12-28 22:00:00', '2026-12-29 12:00:00');

        foreach (['waiter', 'bar_manager', 'kitchen_manager'] as $role) {
            Sanctum::actingAs($this->createUser([$role], ['username' => 'compte_'.$role]));

            $this->getJson('/api/reservations')->assertStatus(403);
            $this->postJson('/api/reservations', $payload)->assertStatus(403);
            $this->getJson(
                '/api/availability?arrival='.rawurlencode('2026-12-28 22:00:00')
                .'&departure='.rawurlencode('2026-12-29 12:00:00'),
            )->assertStatus(403);
        }
    }

    public function test_la_liste_des_reservations_exige_une_authentification(): void
    {
        $this->getJson('/api/reservations')->assertStatus(401);
    }
}
