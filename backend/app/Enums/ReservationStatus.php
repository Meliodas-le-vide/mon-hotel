<?php

namespace App\Enums;

/**
 * Statuts d'une réservation (DEC-021, cahier des charges §5.5) :
 * `confirmee` dès la création (elle bloque la chambre), `arrivee` posé au
 * lot 4 (check-in), `annulee` (ligne conservée pour l'historique) et
 * `non_presentee` (marquée à la main par la réception).
 */
enum ReservationStatus: string
{
    case Confirmee = 'confirmee';
    case Arrivee = 'arrivee';
    case Annulee = 'annulee';
    case NonPresentee = 'non_presentee';

    public function label(): string
    {
        return match ($this) {
            self::Confirmee => 'Confirmée',
            self::Arrivee => 'Arrivée',
            self::Annulee => 'Annulée',
            self::NonPresentee => 'Non présentée',
        };
    }

    /** Une réservation dans cet état bloque la disponibilité de sa chambre. */
    public function blocksAvailability(): bool
    {
        return $this === self::Confirmee || $this === self::Arrivee;
    }

    /**
     * Statuts bloquants, pour les requêtes de disponibilité.
     *
     * @return list<string>
     */
    public static function blockingValues(): array
    {
        return array_values(array_map(
            fn (self $status): string => $status->value,
            array_filter(self::cases(), fn (self $status): bool => $status->blocksAvailability()),
        ));
    }
}
