<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\RolesAndPermissionsSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Rôles fixes, matrice de permissions et modification par l'administrateur
 * (cahier des charges §2.3, DEC-012, DEC-013).
 */
class RolesPermissionsApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();

        $this->admin = $this->createUser(['admin'], ['username' => 'admin']);
    }

    public function test_l_administrateur_liste_les_six_roles_et_les_permissions(): void
    {
        Sanctum::actingAs($this->admin);

        $roles = $this->getJson('/api/roles');
        $roles->assertOk();
        $roles->assertJsonCount(6, 'data');
        $roles->assertJsonFragment(['code' => 'admin', 'label' => 'Administrateur']);
        $roles->assertJsonFragment(['code' => 'bar_manager', 'label' => 'Responsable bar']);
        $roles->assertJsonFragment(['code' => 'kitchen_manager', 'label' => 'Responsable cuisine']);

        $permissions = $this->getJson('/api/permissions');
        $permissions->assertOk();
        $permissions->assertJsonCount(count(RolesAndPermissionsSeeder::permissions()), 'data');
        $permissions->assertJsonStructure(['data' => [['id', 'code', 'label', 'module']]]);
    }

    public function test_la_matrice_initiale_respecte_le_cahier_des_charges(): void
    {
        $grants = fn (string $roleCode): array => Role::query()
            ->where('code', $roleCode)
            ->firstOrFail()
            ->permissions()
            ->pluck('code')
            ->sort()
            ->values()
            ->all();

        // Administrateur : toutes les permissions.
        $this->assertCount(count(RolesAndPermissionsSeeder::permissions()), $grants('admin'));

        // Gérant : supervision, audit ; pas la gestion des comptes ni des rôles (DEC-012).
        $manager = $grants('manager');
        $this->assertContains('audit.view', $manager);
        $this->assertContains('rates.manage', $manager);
        $this->assertContains('purchases.create', $manager);
        $this->assertNotContains('users.manage', $manager);
        $this->assertNotContains('roles.manage', $manager);

        // Réception : imputation « selon autorisation » non accordée.
        $reception = $grants('reception');
        $this->assertContains('stays.checkin_checkout', $reception);
        $this->assertContains('payments.collect', $reception);
        $this->assertNotContains('restaurant.orders.impute', $reception);

        // Serveur : stocks et clients non accordés au seed.
        $waiter = $grants('waiter');
        $this->assertContains('restaurant.orders.create', $waiter);
        $this->assertContains('bar.sales.create', $waiter);
        $this->assertNotContains('stock.manage', $waiter);
        $this->assertNotContains('clients.manage', $waiter);

        // Responsable bar : jamais d'imputation sur chambre (DEC-009).
        $barManager = $grants('bar_manager');
        $this->assertContains('stock.manage', $barManager);
        $this->assertNotContains('restaurant.orders.impute', $barManager);

        // Chambres (DEC-016) : fiche réservée admin + gérant ; état ouvert à la réception.
        $this->assertContains('rooms.manage', $manager);
        $this->assertContains('rooms.status', $manager);
        $this->assertContains('rooms.view', $reception);
        $this->assertContains('rooms.status', $reception);
        $this->assertNotContains('rooms.manage', $reception);
        $this->assertNotContains('rooms.view', $waiter);

        // Responsable cuisine : uniquement la préparation cuisine.
        $this->assertSame(['restaurant.kitchen.update'], $grants('kitchen_manager'));
    }

    public function test_l_administrateur_modifie_les_permissions_d_un_role(): void
    {
        Sanctum::actingAs($this->admin);

        $reception = Role::query()->where('code', 'reception')->firstOrFail();

        $this->putJson('/api/roles/'.$reception->id.'/permissions', [
            'permissions' => ['rooms.view', 'payments.collect', 'restaurant.orders.impute'],
        ])
            ->assertOk()
            ->assertJsonPath('data.code', 'reception');

        $codes = $reception->fresh()->permissions()->pluck('code')->sort()->values()->all();
        $this->assertSame(['payments.collect', 'restaurant.orders.impute', 'rooms.view'], $codes);

        $log = AuditLog::query()->where('action', 'role.permissions_updated')->first();
        $this->assertNotNull($log);
        $this->assertSame($reception->id, (int) $log->entity_id);
        $this->assertContains('stays.checkin_checkout', $log->old_values['permissions']);
        $this->assertNotContains('stays.checkin_checkout', $log->new_values['permissions']);
    }

    public function test_une_permission_inconnue_est_refusee(): void
    {
        Sanctum::actingAs($this->admin);

        $reception = Role::query()->where('code', 'reception')->firstOrFail();

        $this->putJson('/api/roles/'.$reception->id.'/permissions', [
            'permissions' => ['rooms.view', 'permission.inexistante'],
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['permissions.1']);
    }

    public function test_le_role_administrateur_conserve_la_gestion_des_comptes_et_des_roles(): void
    {
        Sanctum::actingAs($this->admin);

        $adminRole = Role::query()->where('code', Role::ADMIN_CODE)->firstOrFail();

        $this->putJson('/api/roles/'.$adminRole->id.'/permissions', [
            'permissions' => ['audit.view'],
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'permissions' => 'Le rôle administrateur doit conserver les permissions « users.manage » et « roles.manage ».',
            ]);

        $this->assertNotSame(['audit.view'], $adminRole->fresh()->permissions()->pluck('code')->all());
    }

    public function test_le_role_responsable_bar_ne_peut_pas_recevoir_l_imputation_sur_chambre(): void
    {
        // DEC-009 : interdiction absolue de l'imputation sur chambre pour le bar.
        Sanctum::actingAs($this->admin);

        $barRole = Role::query()->where('code', Role::BAR_MANAGER_CODE)->firstOrFail();
        $current = $barRole->permissions()->pluck('code')->all();

        $this->putJson('/api/roles/'.$barRole->id.'/permissions', [
            'permissions' => [...$current, Permission::RESTAURANT_ORDERS_IMPUTE],
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors([
                'permissions' => "Le rôle Responsable bar ne peut pas recevoir la permission d'imputation sur chambre (DEC-009).",
            ]);

        $this->assertNotContains(Permission::RESTAURANT_ORDERS_IMPUTE, $barRole->fresh()->permissions()->pluck('code')->all());
    }

    public function test_seul_l_administrateur_consulte_et_modifie_les_roles(): void
    {
        foreach (['manager', 'reception', 'waiter', 'bar_manager', 'kitchen_manager'] as $roleCode) {
            $user = $this->createUser([$roleCode], ['username' => 'role_'.$roleCode]);
            Sanctum::actingAs($user);

            $this->getJson('/api/roles')->assertStatus(403);
            $this->getJson('/api/permissions')->assertStatus(403);
        }
    }

    public function test_une_permission_accordee_ouvre_l_acces_sans_changer_de_role(): void
    {
        // §2.3 : contrôle granulaire — le serveur reçoit « audit.view » et
        // consulte alors le journal d'audit.
        $waiterRole = Role::query()->where('code', 'waiter')->firstOrFail();

        Sanctum::actingAs($this->admin);
        $current = $waiterRole->permissions()->pluck('code')->all();

        $this->putJson('/api/roles/'.$waiterRole->id.'/permissions', [
            'permissions' => [...$current, Permission::AUDIT_VIEW],
        ])->assertOk();

        $waiter = $this->createUser(['waiter'], ['username' => 'serveur']);
        Sanctum::actingAs($waiter);

        $this->getJson('/api/audit-logs')->assertOk();
    }
}
