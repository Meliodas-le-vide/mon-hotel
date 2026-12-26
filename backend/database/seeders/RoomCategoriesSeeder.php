<?php

namespace Database\Seeders;

use App\Models\RoomCategory;
use App\Models\RoomRate;
use Illuminate\Database\Seeder;

/**
 * Catégories de chambres et grille tarifaire validée (cahier des charges §5.3,
 * RG005 et RG006 ; DEC-015). Les montants sont en FCFA et ne doivent pas être
 * modifiés sans décision.
 */
class RoomCategoriesSeeder extends Seeder
{
    /** Date d'entrée en vigueur initiale de la grille (§5.3). */
    public const RATES_VALID_FROM = '2026-12-26';

    /**
     * @return array<string, array{name: string, description: string}>
     */
    public static function categories(): array
    {
        return [
            'cat-1' => [
                'name' => 'En bas',
                'description' => 'Catégorie 1 — chambres situées en bas.',
            ],
            'cat-2' => [
                'name' => 'En haut',
                'description' => 'Catégorie 2 — chambres situées en haut.',
            ],
        ];
    }

    /**
     * Grille tarifaire par catégorie (§5.3) :
     * rate_type => {label, duration_value, duration_unit, amount}.
     *
     * @return array<string, array<string, array{label: string, duration_value: int|null, duration_unit: string|null, amount: int}>>
     */
    public static function rates(): array
    {
        return [
            'cat-1' => [
                'horaire_1h' => ['label' => 'Horaire 1h', 'duration_value' => 1, 'duration_unit' => 'hour', 'amount' => 3000],
                'horaire_2h' => ['label' => 'Horaire 2h', 'duration_value' => 2, 'duration_unit' => 'hour', 'amount' => 5000],
                'horaire_3h' => ['label' => 'Horaire 3h', 'duration_value' => 3, 'duration_unit' => 'hour', 'amount' => 8000],
                'repos' => ['label' => 'Repos', 'duration_value' => 1, 'duration_unit' => 'day', 'amount' => 10000],
                'nuit' => ['label' => 'Nuit', 'duration_value' => null, 'duration_unit' => null, 'amount' => 10000],
                'sejour_24h' => ['label' => 'Séjour 24h', 'duration_value' => 24, 'duration_unit' => 'hour', 'amount' => 15000],
            ],
            'cat-2' => [
                'horaire_1h' => ['label' => 'Horaire 1h', 'duration_value' => 1, 'duration_unit' => 'hour', 'amount' => 5000],
                'horaire_2h' => ['label' => 'Horaire 2h', 'duration_value' => 2, 'duration_unit' => 'hour', 'amount' => 10000],
                'horaire_3h' => ['label' => 'Horaire 3h', 'duration_value' => 3, 'duration_unit' => 'hour', 'amount' => 15000],
                'repos' => ['label' => 'Repos', 'duration_value' => 1, 'duration_unit' => 'day', 'amount' => 15000],
                'nuit' => ['label' => 'Nuit', 'duration_value' => null, 'duration_unit' => null, 'amount' => 15000],
                'sejour_24h' => ['label' => 'Séjour 24h', 'duration_value' => 24, 'duration_unit' => 'hour', 'amount' => 20000],
            ],
        ];
    }

    public function run(): void
    {
        $categories = [];

        foreach (self::categories() as $code => $definition) {
            $categories[$code] = RoomCategory::query()->updateOrCreate(
                ['code' => $code],
                ['name' => $definition['name'], 'description' => $definition['description']],
            );
        }

        foreach (self::rates() as $categoryCode => $rateDefinitions) {
            $category = $categories[$categoryCode];

            foreach ($rateDefinitions as $rateType => $definition) {
                RoomRate::query()->updateOrCreate(
                    ['room_category_id' => $category->getKey(), 'rate_type' => $rateType],
                    [
                        'label' => $definition['label'],
                        'duration_value' => $definition['duration_value'],
                        'duration_unit' => $definition['duration_unit'],
                        'amount' => $definition['amount'],
                        'valid_from' => self::RATES_VALID_FROM,
                    ],
                );
            }
        }
    }
}
