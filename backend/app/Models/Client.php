<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Fiche client (cahier des charges §5.4, §15.2 ; DEC-021) : nom et téléphone
 * obligatoires, prénom, e-mail, adresse, pièce d'identité et notes
 * facultatifs. Aucun client fictif n'est créé par les seeders.
 *
 * @property int $id
 * @property string|null $first_name
 * @property string $last_name
 * @property string $phone
 * @property string|null $email
 * @property string|null $address
 * @property string|null $identity_document_type
 * @property string|null $identity_document_number
 * @property string|null $notes
 * @property-read int|null $reservations_count
 */
#[Fillable(['first_name', 'last_name', 'phone', 'email', 'address', 'identity_document_type', 'identity_document_number', 'notes'])]
class Client extends Model
{
    /**
     * @return HasMany<Reservation, $this>
     */
    public function reservations(): HasMany
    {
        return $this->hasMany(Reservation::class);
    }

    /** Nom complet d'affichage : « Prénom Nom » (prénom facultatif). */
    public function fullName(): string
    {
        $parts = array_filter(
            [$this->first_name, $this->last_name],
            fn (?string $part): bool => $part !== null && $part !== '',
        );

        return implode(' ', $parts);
    }
}
