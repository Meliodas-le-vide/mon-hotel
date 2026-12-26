<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Gestion des comptes par l'administrateur (DEC-012, DEC-013).
 */
class UsersApiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();

        $this->admin = $this->createUser(['admin'], ['username' => 'admin']);
    }

    public function test_un_administrateur_liste_les_comptes_avec_leurs_roles(): void
    {
        $this->createUser(['reception'], ['username' => 'reception', 'name' => 'Réception']);

        Sanctum::actingAs($this->admin);

        $response = $this->getJson('/api/users');

        $response->assertOk();
        $response->assertJsonStructure([
            'data' => [['id', 'name', 'username', 'email', 'is_active', 'must_change_password', 'roles']],
            'meta' => ['current_page', 'total'],
            'links',
        ]);
        $response->assertJsonFragment(['username' => 'reception']);
        $response->assertJsonMissingPath('data.0.password');
    }

    public function test_la_recherche_filtre_les_comptes(): void
    {
        $this->createUser(['waiter'], ['username' => 'serveur']);
        $this->createUser(['reception'], ['username' => 'reception']);

        Sanctum::actingAs($this->admin);

        $response = $this->getJson('/api/users?search=serv');

        $response->assertOk();
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.username', 'serveur');
    }

    public function test_un_administrateur_cree_un_compte_avec_mot_de_passe_temporaire(): void
    {
        Sanctum::actingAs($this->admin);

        $password = $this->randomPassword();

        $response = $this->postJson('/api/users', [
            'name' => 'Nouvelle Réception',
            'username' => 'Reception2',
            'roles' => ['reception'],
            'password' => $password,
            'password_confirmation' => $password,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('data.username', 'reception2');
        $response->assertJsonPath('data.email', null);
        $response->assertJsonPath('data.is_active', true);
        $response->assertJsonPath('data.must_change_password', true);
        $response->assertJsonPath('data.roles.0.code', 'reception');
        $response->assertJsonMissingPath('data.password');

        $user = User::query()->where('username', 'reception2')->firstOrFail();
        $this->assertTrue(Hash::check($password, $user->password));

        $log = AuditLog::query()->where('action', 'user.created')->first();
        $this->assertNotNull($log);
        $this->assertSame($user->id, (int) $log->entity_id);
        $this->assertSame($this->admin->id, $log->user_id);

        $payload = json_encode([$log->old_values, $log->new_values]);
        $this->assertIsString($payload);
        $this->assertStringNotContainsString($password, $payload);
    }

    public function test_la_creation_valide_l_identifiant_unique_le_mot_de_passe_et_les_roles(): void
    {
        $this->createUser(['waiter'], ['username' => 'serveur']);

        Sanctum::actingAs($this->admin);

        $password = $this->randomPassword();

        $this->postJson('/api/users', [
            'name' => 'Doublon',
            'username' => 'serveur',
            'roles' => ['inconnu'],
            'password' => 'court',
            'password_confirmation' => 'autre',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['username', 'roles.0', 'password']);
    }

    public function test_un_administrateur_modifie_un_compte_et_ses_roles(): void
    {
        $target = $this->createUser(['reception'], ['username' => 'reception', 'name' => 'Ancien nom']);

        Sanctum::actingAs($this->admin);

        $response = $this->patchJson('/api/users/'.$target->id, [
            'name' => 'Nouveau nom',
            'username' => 'reception2',
            'email' => 'reception2@exemple.test',
            'roles' => ['reception', 'waiter'],
        ]);

        $response->assertOk();
        $response->assertJsonPath('data.name', 'Nouveau nom');
        $response->assertJsonPath('data.username', 'reception2');
        $response->assertJsonCount(2, 'data.roles');

        $log = AuditLog::query()->where('action', 'user.updated')->first();
        $this->assertNotNull($log);
        $this->assertSame(['reception'], $log->old_values['roles']);
        $this->assertSame(['reception', 'waiter'], $log->new_values['roles']);
    }

    public function test_un_administrateur_desactive_puis_reactive_un_compte(): void
    {
        $target = $this->createUser(['waiter'], ['username' => 'serveur']);

        DB::table('sessions')->insert([
            'id' => 'session-de-test',
            'user_id' => $target->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'test',
            'payload' => 'x',
            'last_activity' => time(),
        ]);

        Sanctum::actingAs($this->admin);

        $this->postJson('/api/users/'.$target->id.'/deactivate')
            ->assertOk()
            ->assertJsonPath('data.is_active', false);

        $this->assertFalse($target->fresh()->is_active);
        $this->assertDatabaseMissing('sessions', ['user_id' => $target->id]);
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'user.deactivated',
            'entity_id' => (string) $target->id,
        ]);

        $this->postJson('/api/users/'.$target->id.'/activate')
            ->assertOk()
            ->assertJsonPath('data.is_active', true);

        $this->assertTrue($target->fresh()->is_active);
        $this->assertDatabaseHas('audit_logs', [
            'action' => 'user.activated',
            'entity_id' => (string) $target->id,
        ]);
    }

    public function test_un_administrateur_ne_peut_pas_desactiver_son_propre_compte(): void
    {
        Sanctum::actingAs($this->admin);

        $this->postJson('/api/users/'.$this->admin->id.'/deactivate')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['account' => 'Vous ne pouvez pas désactiver votre propre compte.']);

        $this->assertTrue($this->admin->fresh()->is_active);
    }

    public function test_le_dernier_administrateur_actif_est_protege(): void
    {
        // Un gérant reçoit la permission de gérer les comptes pour ce test :
        // il agit sur le seul administrateur actif.
        $manager = $this->createUser(['manager'], ['username' => 'gerant']);
        $manager->roles->first()?->permissions()->attach(
            Permission::query()->where('code', Permission::USERS_MANAGE)->firstOrFail()->getKey(),
        );

        Sanctum::actingAs($manager->fresh(['roles.permissions']));

        $this->postJson('/api/users/'.$this->admin->id.'/deactivate')
            ->assertStatus(422)
            ->assertJsonValidationErrors(['account' => 'Impossible de désactiver le dernier administrateur actif.']);

        $this->patchJson('/api/users/'.$this->admin->id, ['roles' => ['manager']])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['roles' => 'Impossible de retirer le rôle administrateur au dernier administrateur actif.']);

        $this->assertTrue($this->admin->fresh()->is_active);
        $this->assertTrue($this->admin->fresh()->hasRole(Role::ADMIN_CODE));
    }

    public function test_la_reinitialisation_du_mot_de_passe_est_temporaire_et_revoque_les_sessions(): void
    {
        $target = $this->createUser(['waiter'], ['username' => 'serveur']);

        DB::table('sessions')->insert([
            'id' => 'session-de-test',
            'user_id' => $target->id,
            'ip_address' => '127.0.0.1',
            'user_agent' => 'test',
            'payload' => 'x',
            'last_activity' => time(),
        ]);

        Sanctum::actingAs($this->admin);

        $newPassword = $this->randomPassword();

        $this->postJson('/api/users/'.$target->id.'/password', [
            'password' => $newPassword,
            'password_confirmation' => $newPassword,
        ])->assertOk();

        $target->refresh();
        $this->assertTrue($target->must_change_password);
        $this->assertTrue(Hash::check($newPassword, $target->password));
        $this->assertDatabaseMissing('sessions', ['user_id' => $target->id]);

        $log = AuditLog::query()->where('action', 'user.password_reset')->first();
        $this->assertNotNull($log);

        $payload = json_encode([$log->old_values, $log->new_values]);
        $this->assertIsString($payload);
        $this->assertStringNotContainsString($newPassword, $payload);
    }

    public function test_les_roles_sans_permission_ne_gerent_pas_les_comptes(): void
    {
        foreach (['manager', 'reception', 'waiter', 'bar_manager', 'kitchen_manager'] as $roleCode) {
            $user = $this->createUser([$roleCode], ['username' => 'compte_'.$roleCode]);
            Sanctum::actingAs($user);

            $this->getJson('/api/users')
                ->assertStatus(403)
                ->assertJsonPath('message', "Vous n'avez pas les droits nécessaires pour effectuer cette action.");

            $this->postJson('/api/users', [
                'name' => 'Interdit',
                'username' => 'interdit_'.$roleCode,
                'password' => $this->randomPassword(),
                'password_confirmation' => $this->randomPassword(),
            ])->assertStatus(403);
        }
    }

    public function test_un_serveur_avec_mot_de_passe_a_jour_recoit_403_sur_les_comptes_les_roles_et_l_audit(): void
    {
        // Confirmation : un serveur dont le mot de passe est déjà changé
        // n'est plus bloqué par « password.changed » ; il reçoit bien 403
        // pour défaut de permission sur les trois écrans d'administration.
        $waiter = $this->createUser(['waiter'], [
            'username' => 'serveur',
            'must_change_password' => false,
        ]);

        Sanctum::actingAs($waiter);

        foreach (['/api/users', '/api/roles', '/api/audit-logs', '/api/permissions'] as $url) {
            $this->getJson($url)
                ->assertStatus(403)
                ->assertJsonPath('message', "Vous n'avez pas les droits nécessaires pour effectuer cette action.")
                ->assertJsonMissingPath('code');
        }

        $this->assertFalse($waiter->fresh()->must_change_password);
    }

    public function test_la_permission_accordee_a_un_role_suffit_sans_etre_administrateur(): void
    {
        // §2.3 : les droits sont granulaires, pas liés au nom du rôle.
        $waiter = $this->createUser(['waiter'], ['username' => 'serveur']);
        $waiter->roles->first()?->permissions()->attach(
            Permission::query()->where('code', Permission::USERS_MANAGE)->firstOrFail()->getKey(),
        );

        Sanctum::actingAs($waiter->fresh(['roles.permissions']));

        $this->getJson('/api/users')->assertOk();
    }
}
