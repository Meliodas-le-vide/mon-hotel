<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

/**
 * Rôles fixes et permissions granulaires (cahier des charges §2.1 à §2.3, DEC-012).
 *
 * - Les 6 rôles sont fixes : aucun rôle personnalisé.
 * - Les cellules « Selon autorisation » et « Non ou limité » de la matrice
 *   §2.3 ne sont pas accordées ici : l'administrateur peut les attribuer.
 * - DEC-009 : aucun rôle du bar ne reçoit de permission d'imputation.
 * - Le rôle administrateur reçoit toutes les permissions, dont `users.manage`
 *   et `roles.manage` (garde-fou contre l'enfermement, DEC-012).
 */
class RolesAndPermissionsSeeder extends Seeder
{
    /**
     * @return array<string, array{label: string, description: string}>
     */
    public static function roles(): array
    {
        return [
            'admin' => [
                'label' => 'Administrateur',
                'description' => 'Paramètres techniques, comptes, rôles, permissions et configuration générale.',
            ],
            'manager' => [
                'label' => 'Gérant',
                'description' => 'Supervision générale, finances, achats, stocks, rapports et contrôle.',
            ],
            'reception' => [
                'label' => 'Réceptionniste',
                'description' => 'Clients, chambres, réservations, séjours, check-in, check-out et facturation hôtelière.',
            ],
            'waiter' => [
                'label' => 'Serveur',
                'description' => 'Commandes restaurant, service, encaissements et opérations autorisées.',
            ],
            'bar_manager' => [
                'label' => 'Responsable bar',
                'description' => 'Ventes du bar, boissons et suivi du stock du bar.',
            ],
            'kitchen_manager' => [
                'label' => 'Responsable cuisine',
                'description' => "Consultation et mise à jour de l'état des commandes à préparer.",
            ],
        ];
    }

    /**
     * @return array<string, array{label: string, module: string}>
     */
    public static function permissions(): array
    {
        return [
            'rooms.view' => ['label' => 'Consulter les chambres', 'module' => 'Chambres'],
            'rooms.manage' => ['label' => 'Modifier une chambre (nom, catégorie, activation)', 'module' => 'Chambres'],
            'rooms.status' => ['label' => 'Changer l’état d’une chambre', 'module' => 'Chambres'],
            'reservations.manage' => ['label' => 'Créer ou modifier une réservation', 'module' => 'Réservations'],
            'stays.checkin_checkout' => ['label' => 'Effectuer un check-in ou un check-out', 'module' => 'Séjours'],
            'rates.manage' => ['label' => 'Modifier les tarifs', 'module' => 'Tarifs'],
            'clients.manage' => ['label' => 'Gérer les clients', 'module' => 'Clients'],
            'restaurant.orders.create' => ['label' => 'Créer une commande restaurant', 'module' => 'Restaurant'],
            'restaurant.kitchen.update' => ['label' => 'Mettre à jour la préparation cuisine', 'module' => 'Restaurant'],
            'restaurant.orders.impute' => ['label' => 'Imputer une consommation à une chambre', 'module' => 'Restaurant'],
            'bar.sales.create' => ['label' => 'Enregistrer une vente au bar', 'module' => 'Bar'],
            'payments.collect' => ['label' => 'Encaisser un paiement', 'module' => 'Finance'],
            'stock.manage' => ['label' => 'Gérer les stocks', 'module' => 'Stocks'],
            'purchases.create' => ['label' => 'Enregistrer un achat', 'module' => 'Achats'],
            'expenses.create' => ['label' => 'Enregistrer une dépense', 'module' => 'Dépenses'],
            'reports.financial.view' => ['label' => 'Consulter les rapports financiers', 'module' => 'Rapports'],
            'users.manage' => ['label' => 'Gérer les utilisateurs', 'module' => 'Administration'],
            'roles.manage' => ['label' => 'Gérer les rôles et permissions', 'module' => 'Administration'],
            'audit.view' => ['label' => "Consulter le journal d'audit", 'module' => 'Administration'],
        ];
    }

    /**
     * Attribution initiale des permissions aux rôles (matrice §2.3).
     *
     * @return array<string, list<string>>
     */
    public static function matrix(): array
    {
        return [
            'admin' => array_keys(self::permissions()),
            'manager' => [
                'rooms.view',
                'rooms.manage',
                'rooms.status',
                'reservations.manage',
                'stays.checkin_checkout',
                'rates.manage',
                'clients.manage',
                'restaurant.orders.create',
                'restaurant.kitchen.update',
                'restaurant.orders.impute',
                'bar.sales.create',
                'payments.collect',
                'stock.manage',
                'purchases.create',
                'expenses.create',
                'reports.financial.view',
                'audit.view',
            ],
            'reception' => [
                'rooms.view',
                'rooms.status',
                'reservations.manage',
                'stays.checkin_checkout',
                'clients.manage',
                'payments.collect',
            ],
            'waiter' => [
                'restaurant.orders.create',
                'bar.sales.create',
                'payments.collect',
            ],
            'bar_manager' => [
                'bar.sales.create',
                'payments.collect',
                'stock.manage',
            ],
            'kitchen_manager' => [
                'restaurant.kitchen.update',
            ],
        ];
    }

    public function run(): void
    {
        $permissionIds = [];

        foreach (self::permissions() as $code => $definition) {
            $permission = Permission::query()->updateOrCreate(
                ['code' => $code],
                ['label' => $definition['label'], 'module' => $definition['module']],
            );

            $permissionIds[$code] = $permission->getKey();
        }

        $roles = [];

        foreach (self::roles() as $code => $definition) {
            $roles[$code] = Role::query()->updateOrCreate(
                ['code' => $code],
                ['label' => $definition['label'], 'description' => $definition['description']],
            );
        }

        foreach (self::matrix() as $roleCode => $permissionCodes) {
            $ids = array_map(
                fn (string $code): int => (int) $permissionIds[$code],
                $permissionCodes,
            );

            $roles[$roleCode]->permissions()->sync($ids);
        }
    }
}
