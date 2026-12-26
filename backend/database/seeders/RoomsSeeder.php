<?php

namespace Database\Seeders;

use App\Enums\RoomOperationalStatus;
use App\Models\Room;
use App\Models\RoomCategory;
use Illuminate\Database\Seeder;

/**
 * Les 20 chambres réelles du lot 2 (DEC-015) : chaque chambre est identifiée
 * par un nom unique — accents et apostrophes respectés — répartie en deux
 * catégories de 10. État initial : Libre ; toutes actives.
 *
 * Seeder idempotent : `firstOrCreate` par nom — relancer le seeder ne modifie
 * pas une chambre déjà existante (nom, catégorie, état, activation).
 */
class RoomsSeeder extends Seeder
{
    /**
     * @return array<string, list<string>>
     */
    public static function roomsByCategory(): array
    {
        return [
            'cat-1' => [
                'Katiola',
                'Ouélé',
                'Daloa',
                'Yakro',
                'Man',
                'Bouna',
                'Bouaké',
                'Soubré',
                'Daoukro',
                'Divo',
            ],
            'cat-2' => [
                'Ebimpé',
                "M'Bahiakro",
                'Bondoukou',
                'Zuénoula',
                'Adzopé',
                'Grand Alépé',
                'Konaéni',
                'Bongouanou',
                'Dimbokro',
                'Toumodi',
            ],
        ];
    }

    public function run(): void
    {
        /** @var array<string, int|string> $categories */
        $categories = RoomCategory::query()->pluck('id', 'code')->all();

        foreach (self::roomsByCategory() as $categoryCode => $names) {
            if (! array_key_exists($categoryCode, $categories)) {
                $this->command?->warn(
                    "Catégorie « {$categoryCode} » absente : lancez RoomCategoriesSeeder avant RoomsSeeder.",
                );

                continue;
            }

            $categoryId = (int) $categories[$categoryCode];
            $area = RoomCategoriesSeeder::categories()[$categoryCode]['name'];

            foreach ($names as $name) {
                Room::query()->firstOrCreate(
                    ['name' => $name],
                    [
                        'room_category_id' => $categoryId,
                        'floor_or_area' => $area,
                        'description' => null,
                        'operational_status' => RoomOperationalStatus::Libre,
                        'is_active' => true,
                    ],
                );
            }
        }
    }
}
