<?php

namespace Tests\Feature;

use App\Enums\RoomOperationalStatus;
use App\Models\Room;
use App\Models\RoomCategory;
use App\Models\RoomRate;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Lecture des chambres, catégories et grille tarifaire du lot 2
 * (DEC-015, §5.3).
 */
class RoomsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
        $this->seedRoomCatalog();
    }

    public function test_les_20_chambres_reelles_sont_creees_avec_leurs_noms_exacts(): void
    {
        $this->assertSame(20, Room::query()->count());
        $this->assertSame(2, RoomCategory::query()->count());

        $bas = Room::query()
            ->whereHas('category', fn ($query) => $query->where('code', 'cat-1'))
            ->orderBy('id')
            ->pluck('name')
            ->all();
        $haut = Room::query()
            ->whereHas('category', fn ($query) => $query->where('code', 'cat-2'))
            ->orderBy('id')
            ->pluck('name')
            ->all();

        $this->assertSame(
            ['Katiola', 'Ouélé', 'Daloa', 'Yakro', 'Man', 'Bouna', 'Bouaké', 'Soubré', 'Daoukro', 'Divo'],
            $bas,
        );
        $this->assertSame(
            ['Ebimpé', "M'Bahiakro", 'Bondoukou', 'Zuénoula', 'Adzopé', 'Grand Alépé', 'Konaéni', 'Bongouanou', 'Dimbokro', 'Toumodi'],
            $haut,
        );

        $this->assertSame(0, Room::query()->where('operational_status', '!=', RoomOperationalStatus::Libre->value)->count());
        $this->assertSame(20, Room::query()->where('is_active', true)->count());
        $this->assertSame(10, Room::query()->where('floor_or_area', 'En bas')->count());
        $this->assertSame(10, Room::query()->where('floor_or_area', 'En haut')->count());
    }

    public function test_la_grille_tarifaire_du_5_3_est_seedee_pour_les_deux_categories(): void
    {
        $expected = [
            'cat-1' => ['horaire_1h' => 3000, 'horaire_2h' => 5000, 'horaire_3h' => 8000, 'repos' => 10000, 'nuit' => 10000, 'sejour_24h' => 15000],
            'cat-2' => ['horaire_1h' => 5000, 'horaire_2h' => 10000, 'horaire_3h' => 15000, 'repos' => 15000, 'nuit' => 15000, 'sejour_24h' => 20000],
        ];

        foreach ($expected as $code => $amounts) {
            $category = RoomCategory::query()->where('code', $code)->firstOrFail();
            $rates = RoomRate::query()
                ->where('room_category_id', $category->getKey())
                ->orderBy('id')
                ->pluck('amount', 'rate_type')
                ->all();

            $this->assertSame($amounts, $rates);
        }

        $labels = RoomRate::query()
            ->where('room_category_id', RoomCategory::query()->where('code', 'cat-1')->value('id'))
            ->orderBy('id')
            ->pluck('label')
            ->all();

        $this->assertSame(['Horaire 1h', 'Horaire 2h', 'Horaire 3h', 'Repos', 'Nuit', 'Séjour 24h'], $labels);
    }

    public function test_la_reception_consulte_les_20_chambres_avec_categorie_et_tarif_de_nuit(): void
    {
        $reception = $this->createUser(['reception'], ['username' => 'reception']);
        Sanctum::actingAs($reception);

        $response = $this->getJson('/api/rooms');

        $response->assertOk();
        $response->assertJsonCount(20, 'data');
        $response->assertJsonStructure([
            'data' => [[
                'id', 'name', 'category' => ['id', 'code', 'name'], 'floor_or_area', 'description',
                'operational_status', 'operational_status_label', 'is_active', 'night_rate',
            ]],
        ]);

        /** @var array<string, array<string, mixed>> $rooms */
        $rooms = collect($response->json('data'))->keyBy('name')->all();

        $this->assertSame('En bas', $rooms['Ouélé']['category']['name']);
        $this->assertSame(10000, $rooms['Ouélé']['night_rate']);
        $this->assertSame('libre', $rooms['Ouélé']['operational_status']);
        $this->assertSame('Libre', $rooms['Ouélé']['operational_status_label']);

        $this->assertSame('En haut', $rooms["M'Bahiakro"]['category']['name']);
        $this->assertSame(15000, $rooms["M'Bahiakro"]['night_rate']);
        $this->assertArrayHasKey('Grand Alépé', $rooms);
    }

    public function test_le_catalogue_des_categories_expose_les_six_formules_par_categorie(): void
    {
        $reception = $this->createUser(['reception'], ['username' => 'reception']);
        Sanctum::actingAs($reception);

        $response = $this->getJson('/api/room-categories');

        $response->assertOk();
        $response->assertJsonCount(2, 'data');

        $categories = collect($response->json('data'));

        $cat1 = $categories->firstWhere('code', 'cat-1');
        $this->assertSame('En bas', $cat1['name']);
        $this->assertSame(10000, $cat1['night_rate']);
        $this->assertCount(6, $cat1['rates']);
        $this->assertSame(
            ['Horaire 1h', 'Horaire 2h', 'Horaire 3h', 'Repos', 'Nuit', 'Séjour 24h'],
            array_column($cat1['rates'], 'label'),
        );
        $this->assertSame([3000, 5000, 8000, 10000, 10000, 15000], array_column($cat1['rates'], 'amount'));

        $cat2 = $categories->firstWhere('code', 'cat-2');
        $this->assertSame('En haut', $cat2['name']);
        $this->assertSame(15000, $cat2['night_rate']);
        $this->assertSame([5000, 10000, 15000, 15000, 15000, 20000], array_column($cat2['rates'], 'amount'));
    }

    public function test_les_profils_sans_rooms_view_recoivent_403(): void
    {
        foreach (['waiter', 'bar_manager', 'kitchen_manager'] as $role) {
            $user = $this->createUser([$role], ['username' => 'compte_'.$role]);
            Sanctum::actingAs($user);

            $this->getJson('/api/rooms')
                ->assertStatus(403)
                ->assertJsonPath('message', "Vous n'avez pas les droits nécessaires pour effectuer cette action.");

            $this->getJson('/api/room-categories')->assertStatus(403);
        }
    }

    public function test_la_liste_des_chambres_exige_une_authentification(): void
    {
        $this->getJson('/api/rooms')->assertStatus(401);
    }

    public function test_relancer_les_seeders_ne_modifie_pas_les_chambres_existantes(): void
    {
        $room = Room::query()->where('name', 'Daloa')->firstOrFail();
        $room->forceFill(['operational_status' => RoomOperationalStatus::EnMaintenance])->save();

        $this->seedRoomCatalog();

        $this->assertSame(20, Room::query()->count());
        $this->assertSame(
            RoomOperationalStatus::EnMaintenance,
            Room::query()->where('name', 'Daloa')->firstOrFail()->operational_status,
        );
    }
}
