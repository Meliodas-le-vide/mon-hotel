<?php

/*
|--------------------------------------------------------------------------
| Messages de validation (français) — lot 1
|--------------------------------------------------------------------------
| Le cahier des charges (§4.2, §13.3) impose une interface et des erreurs en
| français, affichées près du champ concerné. Ce fichier couvre les règles
| utilisées par les requêtes de l'API ; il sera complété lot par lot.
*/

return [

    'required' => 'Le champ :attribute est obligatoire.',
    'string' => 'Le champ :attribute doit être une chaîne de caractères.',
    'integer' => 'Le champ :attribute doit être un nombre entier.',
    'boolean' => 'Le champ :attribute doit être vrai ou faux.',
    'array' => 'Le champ :attribute doit être une liste.',
    'email' => 'Le champ :attribute doit être une adresse e-mail valide.',
    'confirmed' => 'La confirmation du champ :attribute ne correspond pas.',
    'current_password' => 'Le mot de passe actuel est incorrect.',
    'date' => 'Le champ :attribute doit être une date valide.',
    'exists' => 'La valeur choisie pour :attribute est invalide.',
    'enum' => 'La valeur choisie pour :attribute est invalide.',
    'in' => 'La valeur choisie pour :attribute est invalide.',
    'unique' => 'La valeur du champ :attribute est déjà utilisée.',
    'alpha_dash' => 'Le champ :attribute ne peut contenir que des lettres, des chiffres, des tirets et des traits de soulignement.',
    'after' => 'Le champ :attribute doit être postérieur à :date.',
    'after_or_equal' => 'Le champ :attribute doit être postérieur ou égal à :date.',
    'prohibited' => 'Le champ :attribute ne peut pas être modifié ici.',
    'max' => [
        'string' => 'Le champ :attribute ne peut pas dépasser :max caractères.',
        'array' => 'Le champ :attribute ne peut pas contenir plus de :max éléments.',
    ],
    'min' => [
        'string' => 'Le champ :attribute doit contenir au moins :min caractères.',
        'array' => 'Le champ :attribute doit contenir au moins :min éléments.',
    ],
    'password' => [
        'letters' => 'Le champ :attribute doit contenir au moins une lettre.',
        'mixed' => 'Le champ :attribute doit contenir au moins une majuscule et une minuscule.',
        'numbers' => 'Le champ :attribute doit contenir au moins un chiffre.',
        'symbols' => 'Le champ :attribute doit contenir au moins un caractère spécial.',
        'uncompromised' => 'Ce :attribute est apparu dans une fuite de données. Veuillez en choisir un autre.',
    ],

    'custom' => [
        'roles' => [
            'array' => 'Les rôles doivent être fournis sous forme de liste.',
        ],
        'permissions' => [
            'array' => 'Les permissions doivent être fournies sous forme de liste.',
        ],
    ],

    'attributes' => [
        'name' => 'nom',
        'username' => 'nom d\'utilisateur',
        'email' => 'e-mail',
        'password' => 'mot de passe',
        'current_password' => 'mot de passe actuel',
        'roles' => 'rôles',
        'roles.*' => 'rôle',
        'permissions' => 'permissions',
        'permissions.*' => 'permission',
        'is_active' => 'activation',
        'status' => 'état',
        'room_category_id' => 'catégorie',
        'floor_or_area' => 'zone',
        'description' => 'description',
        'search' => 'recherche',
        'action' => 'action',
        'user' => 'utilisateur',
        'from' => 'date de début',
        'to' => 'date de fin',
        'last_name' => 'nom',
        'first_name' => 'prénom',
        'phone' => 'téléphone',
        'address' => 'adresse',
        'identity_document_type' => "type de pièce d'identité",
        'identity_document_number' => "numéro de pièce d'identité",
        'notes' => 'notes',
        'client_id' => 'client',
        'room_id' => 'chambre',
        'room' => 'chambre',
        'expected_arrival_at' => "date et heure d'arrivée",
        'expected_departure_at' => 'date et heure de départ',
        'arrival' => "date et heure d'arrivée",
        'departure' => 'date et heure de départ',
        'reason' => "motif d'annulation",
    ],

];
