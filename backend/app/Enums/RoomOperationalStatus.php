<?php

namespace App\Enums;

/**
 * États opérationnels des chambres du lot 2 (DEC-015).
 *
 * « Occupée » n'est jamais choisi ni modifié à la main : il proviendra des
 * séjours (check-in / check-out) au lot 4 (DEC-016).
 */
enum RoomOperationalStatus: string
{
    case Libre = 'libre';
    case Occupee = 'occupee';
    case ANettoyer = 'a_nettoyer';
    case EnMaintenance = 'en_maintenance';

    public function label(): string
    {
        return match ($this) {
            self::Libre => 'Libre',
            self::Occupee => 'Occupée',
            self::ANettoyer => 'À nettoyer',
            self::EnMaintenance => 'En maintenance',
        };
    }

    /**
     * États qu'une personne autorisée peut choisir manuellement (hors « Occupée »).
     *
     * @return list<self>
     */
    public static function selectableManually(): array
    {
        return [self::Libre, self::ANettoyer, self::EnMaintenance];
    }
}
