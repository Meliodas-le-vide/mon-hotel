<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Changement du mot de passe de l'utilisateur connecté (DEC-012).
 */
class PasswordTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
    }

    public function test_un_mot_de_passe_temporaire_bloque_les_routes_protegees(): void
    {
        $user = $this->createUser(['admin'], ['must_change_password' => true]);
        Sanctum::actingAs($user);

        // /api/me reste accessible pour connaître l'état du compte.
        $this->getJson('/api/me')->assertOk()->assertJsonPath('user.must_change_password', true);

        $this->getJson('/api/users')
            ->assertStatus(403)
            ->assertJsonPath('code', 'password_change_required')
            ->assertJsonPath('message', "Vous devez d'abord changer votre mot de passe.");
    }

    public function test_un_utilisateur_peut_changer_son_propre_mot_de_passe(): void
    {
        $current = $this->randomPassword();
        $new = $this->randomPassword();

        $user = $this->createUser(['admin'], [
            'password' => $current,
            'must_change_password' => true,
        ]);

        Sanctum::actingAs($user);

        $this->putJson('/api/password', [
            'current_password' => $current,
            'password' => $new,
            'password_confirmation' => $new,
        ])->assertNoContent();

        $user->refresh();

        $this->assertFalse($user->must_change_password);
        $this->assertTrue(Hash::check($new, $user->password));

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'user.password_changed',
            'actor_username' => $user->username,
        ]);

        // Les routes protégées redeviennent accessibles.
        $this->getJson('/api/users')->assertOk();
    }

    public function test_le_mot_de_passe_actuel_doit_etre_correct(): void
    {
        $user = $this->createUser(['waiter'], ['password' => $this->randomPassword()]);
        Sanctum::actingAs($user);

        $new = $this->randomPassword();

        $this->putJson('/api/password', [
            'current_password' => 'ce-n-est-pas-le-bon',
            'password' => $new,
            'password_confirmation' => $new,
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['current_password' => 'Le mot de passe actuel est incorrect.']);
    }

    public function test_le_nouveau_mot_de_passe_exige_dix_caracteres_et_une_confirmation(): void
    {
        $current = $this->randomPassword();
        $user = $this->createUser(['waiter'], ['password' => $current]);
        Sanctum::actingAs($user);

        $this->putJson('/api/password', [
            'current_password' => $current,
            'password' => 'court',
            'password_confirmation' => 'court',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);

        $this->putJson('/api/password', [
            'current_password' => $current,
            'password' => str_repeat('a', 12),
            'password_confirmation' => str_repeat('a', 11).'b',
        ])
            ->assertStatus(422)
            ->assertJsonValidationErrors(['password']);
    }

    public function test_aucun_mot_de_passe_n_est_enregistre_dans_le_journal_d_audit(): void
    {
        $current = $this->randomPassword();
        $new = $this->randomPassword();

        $user = $this->createUser(['waiter'], ['password' => $current]);
        Sanctum::actingAs($user);

        $this->putJson('/api/password', [
            'current_password' => $current,
            'password' => $new,
            'password_confirmation' => $new,
        ])->assertNoContent();

        $log = AuditLog::query()->where('action', 'user.password_changed')->first();

        $this->assertNotNull($log);

        $payload = json_encode([$log->old_values, $log->new_values]);
        $this->assertIsString($payload);
        $this->assertStringNotContainsString($current, $payload);
        $this->assertStringNotContainsString($new, $payload);

        foreach (['password', 'password_confirmation', 'current_password', 'new_password', 'token', 'remember_token'] as $forbidden) {
            $this->assertStringNotContainsString('"'.$forbidden.'":', $payload);
        }
    }

    public function test_le_changement_de_mot_de_passe_exige_une_authentification(): void
    {
        $this->putJson('/api/password', [
            'current_password' => 'x',
            'password' => str_repeat('a', 12),
            'password_confirmation' => str_repeat('a', 12),
        ])->assertStatus(401);
    }
}
