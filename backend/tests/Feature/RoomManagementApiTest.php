<?php

namespace Tests\Feature;

use App\Enums\RoomOperationalStatus;
use App\Models\AuditLog;
use App\Models\Room;
use App\Models\RoomCategory;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Modification des chambres et changement d'état (DEC-015, DEC-016).
 */
class RoomManagementApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
        $this->seedRoomCatalog();
    }

    private function room(string $name): Room
    {
        return Room::query()->where('name', $name)->firstOrFail();
    }

    public function test_un_gerant_renomme_une_chambre_avec_audit_et_accents_conserves(): void
    {
        $manager = $this->createUser(['manager'], ['username' => 'gerant']);
        Sanctum::actingAs($manager);
        $room = $this->room('Daloa');

        $this->patchJson('/api/rooms/'.$room->id, ['name' => 'Daloa Élégant'])
            ->assertOk()
            ->assertJsonPath('data.name', 'Daloa Élégant');

        $this->assertSame('Daloa Élégant', $room->fresh()->name);

        $log = AuditLog::query()->where('action', 'room.updated')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('Daloa', $log->old_values['name']);
        $this->assertSame('Daloa Élégant', $log->new_values['name']);
    }

    public function test_un_nom_de_chambre_deja_utilise_est_refuse_en_francais(): void
    {
        $admin = $this->createUser(['admin'], ['username' => 'admin']);
        Sanctum::actingAs($admin);
        $room = $this->room('Daloa');

        $this->patchJson('/api/rooms/'.$room->id, ['name' => 'Ouélé'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name']);

        $this->assertSame('Daloa', $room->fresh()->name);

        // Conserver le même nom sur la même chambre reste accepté.
        $this->patchJson('/api/rooms/'.$room->id, ['name' => 'Daloa'])->assertOk();
    }

    public function test_un_gerant_change_la_categorie_et_l_activation(): void
    {
        $manager = $this->createUser(['manager'], ['username' => 'gerant']);
        Sanctum::actingAs($manager);
        $room = $this->room('Katiola');
        $cat2 = RoomCategory::query()->where('code', 'cat-2')->firstOrFail();

        $this->patchJson('/api/rooms/'.$room->id, [
            'room_category_id' => $cat2->id,
            'floor_or_area' => 'En haut',
            'is_active' => false,
        ])
            ->assertOk()
            ->assertJsonPath('data.category.code', 'cat-2')
            ->assertJsonPath('data.is_active', false);

        $fresh = $room->fresh();
        $this->assertSame($cat2->id, $fresh->room_category_id);
        $this->assertFalse($fresh->is_active);

        $log = AuditLog::query()->where('action', 'room.updated')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('cat-1', $log->old_values['category']);
        $this->assertSame('cat-2', $log->new_values['category']);
    }

    public function test_la_reception_ne_modifie_pas_la_fiche_d_une_chambre(): void
    {
        $reception = $this->createUser(['reception'], ['username' => 'reception']);
        Sanctum::actingAs($reception);
        $room = $this->room('Yakro');

        $this->patchJson('/api/rooms/'.$room->id, ['name' => 'Yakro 2'])
            ->assertStatus(403)
            ->assertJsonPath('message', "Vous n'avez pas les droits nécessaires pour effectuer cette action.");

        $this->assertSame('Yakro', $room->fresh()->name);
    }

    public function test_la_reception_change_l_etat_avec_audit(): void
    {
        $reception = $this->createUser(['reception'], ['username' => 'reception']);
        Sanctum::actingAs($reception);
        $room = $this->room('Man');

        $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'a_nettoyer'])
            ->assertOk()
            ->assertJsonPath('data.operational_status', 'a_nettoyer')
            ->assertJsonPath('data.operational_status_label', 'À nettoyer');

        $this->assertSame(RoomOperationalStatus::ANettoyer, $room->fresh()->operational_status);

        $log = AuditLog::query()->where('action', 'room.status_updated')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('libre', $log->old_values['operational_status']);
        $this->assertSame('a_nettoyer', $log->new_values['operational_status']);
    }

    public function test_un_serveur_ne_change_pas_l_etat_d_une_chambre(): void
    {
        $waiter = $this->createUser(['waiter'], ['username' => 'serveur']);
        Sanctum::actingAs($waiter);
        $room = $this->room('Bouna');

        $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'en_maintenance'])
            ->assertStatus(403);

        $this->assertSame(RoomOperationalStatus::Libre, $room->fresh()->operational_status);
    }

    public function test_l_etat_occupee_ne_peut_pas_etre_choisi_manuellement(): void
    {
        $admin = $this->createUser(['admin'], ['username' => 'admin']);
        Sanctum::actingAs($admin);
        $room = $this->room('Divo');

        $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'occupee'])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'status' => "L'état « Occupée » ne peut pas être choisi manuellement : il provient du check-in (lot 4).",
            ]);

        $this->assertSame(RoomOperationalStatus::Libre, $room->fresh()->operational_status);
        $this->assertSame(0, AuditLog::query()->where('action', 'room.status_updated')->count());
    }

    public function test_une_chambre_occupee_ne_change_pas_d_etat_manuellement(): void
    {
        $admin = $this->createUser(['admin'], ['username' => 'admin']);
        Sanctum::actingAs($admin);
        $room = $this->room('Soubré');
        $room->forceFill(['operational_status' => RoomOperationalStatus::Occupee])->save();

        foreach (['libre', 'a_nettoyer', 'en_maintenance'] as $status) {
            $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => $status])
                ->assertStatus(422)
                ->assertJsonValidationErrors([
                    'status' => "Une chambre occupée ne peut pas changer d'état manuellement : son état sera mis à jour par les opérations de séjour.",
                ]);
        }

        $this->assertSame(RoomOperationalStatus::Occupee, $room->fresh()->operational_status);
        $this->assertSame(0, AuditLog::query()->where('action', 'room.status_updated')->count());
    }

    public function test_un_etat_inconnu_est_refuse_et_le_meme_etat_est_sans_effet(): void
    {
        $reception = $this->createUser(['reception'], ['username' => 'reception']);
        Sanctum::actingAs($reception);
        $room = $this->room('Toumodi');

        $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'inconnu'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['status']);

        $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'libre'])
            ->assertOk()
            ->assertJsonPath('data.operational_status', 'libre');

        $this->assertSame(0, AuditLog::query()->where('action', 'room.status_updated')->count());
    }

    public function test_le_gerant_et_l_administrateur_peuvent_aussi_changer_l_etat(): void
    {
        $room = $this->room('Bondoukou');

        foreach (['manager' => 'gerant', 'admin' => 'admin'] as $role => $username) {
            $user = $this->createUser([$role], ['username' => $username]);
            Sanctum::actingAs($user);

            $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'en_maintenance'])->assertOk();
            $this->postJson('/api/rooms/'.$room->id.'/status', ['status' => 'libre'])->assertOk();
        }
    }
}
