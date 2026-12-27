<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * « Mon profil » (DEC-021) : l'utilisateur modifie son e-mail et son
 * téléphone ; le nom et les rôles sont en lecture seule.
 */
class ProfileApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
    }

    public function test_un_utilisateur_modifie_son_email_et_son_telephone_avec_audit(): void
    {
        $user = $this->createUser(['waiter'], [
            'username' => 'serveur',
            'email' => 'ancien@example.test',
            'phone' => null,
        ]);
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', [
            'email' => 'nouveau@example.test',
            'phone' => '+225 01 02 03 04 05',
        ])
            ->assertOk()
            ->assertJsonPath('data.email', 'nouveau@example.test')
            ->assertJsonPath('data.phone', '+225 01 02 03 04 05')
            ->assertJsonPath('data.username', 'serveur');

        $fresh = $user->fresh();
        $this->assertNotNull($fresh);
        $this->assertSame('nouveau@example.test', $fresh->email);
        $this->assertSame('+225 01 02 03 04 05', $fresh->phone);

        $log = AuditLog::query()->where('action', 'user.profile_updated')->first();
        $this->assertNotNull($log);
        $this->assertIsArray($log->old_values);
        $this->assertIsArray($log->new_values);
        $this->assertSame('ancien@example.test', $log->old_values['email']);
        $this->assertSame('nouveau@example.test', $log->new_values['email']);
        $this->assertSame('+225 01 02 03 04 05', $log->new_values['phone']);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('user.email', 'nouveau@example.test')
            ->assertJsonPath('user.phone', '+225 01 02 03 04 05');
    }

    public function test_le_nom_et_les_roles_sont_en_lecture_seule(): void
    {
        $user = $this->createUser(['reception'], ['username' => 'reception']);
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', ['name' => 'Nom modifié'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['name' => 'Le champ nom ne peut pas être modifié ici.']);

        $this->patchJson('/api/profile', ['roles' => ['admin']])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['roles' => 'Le champ rôles ne peut pas être modifié ici.']);

        $fresh = $user->fresh(['roles']);
        $this->assertNotNull($fresh);
        $this->assertNotSame('Nom modifié', $fresh->name);
        $this->assertSame(['reception'], $fresh->roles->pluck('code')->all());
    }

    public function test_l_email_doit_etre_valide_unique_et_peut_etre_efface(): void
    {
        $this->createUser([], ['username' => 'autre', 'email' => 'autre@example.test']);
        $user = $this->createUser([], ['username' => 'serveur', 'email' => 'serveur@example.test']);
        Sanctum::actingAs($user);

        $this->patchJson('/api/profile', ['email' => 'autre@example.test'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $this->patchJson('/api/profile', ['email' => 'invalide'])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['email']);

        $this->patchJson('/api/profile', ['email' => null, 'phone' => null])
            ->assertOk()
            ->assertJsonPath('data.email', null)
            ->assertJsonPath('data.phone', null);
    }

    public function test_la_modification_du_profil_exige_une_session(): void
    {
        $this->patchJson('/api/profile', ['phone' => '0102030405'])->assertStatus(401);
    }
}
