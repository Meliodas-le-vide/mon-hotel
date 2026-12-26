<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/**
 * Connexion, déconnexion et session Sanctum (DEC-012, §2.2, §13.1).
 */
class AuthTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
    }

    public function test_un_compte_actif_peut_se_connecter_avec_son_identifiant_court(): void
    {
        $password = $this->randomPassword();
        $user = $this->createUser(['admin'], ['username' => 'admin', 'password' => $password]);

        $this->actingAsSpa();

        $response = $this->postJson('/api/login', [
            'username' => 'Admin',
            'password' => $password,
        ]);

        $response->assertOk();
        $response->assertJsonPath('user.username', 'admin');
        $response->assertJsonPath('user.is_active', true);
        $response->assertJsonPath('user.must_change_password', false);
        $response->assertJsonPath('user.roles.0.code', 'admin');
        $response->assertJsonStructure([
            'user' => ['id', 'name', 'username', 'email', 'is_active', 'must_change_password', 'roles', 'permissions'],
        ]);
        $response->assertJsonMissingPath('user.password');

        $this->assertAuthenticatedAs($user, 'web');

        // La session ouverte permet d'appeler /api/me.
        $this->getJson('/api/me')->assertOk()->assertJsonPath('user.username', 'admin');

        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.login', 'actor_username' => 'admin']);
    }

    public function test_un_mot_de_passe_incorrect_renvoie_un_message_generique_et_est_audite(): void
    {
        $this->createUser(['waiter'], ['username' => 'serveur', 'password' => $this->randomPassword()]);

        $this->actingAsSpa();

        $response = $this->postJson('/api/login', [
            'username' => 'serveur',
            'password' => 'mauvais-mot-de-passe',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['username' => 'Identifiant ou mot de passe incorrect.']);
        $this->assertGuest('web');

        $log = AuditLog::query()->where('action', 'auth.login_failed')->first();

        $this->assertNotNull($log);
        $this->assertNull($log->user_id);
        $this->assertSame('serveur', $log->actor_username);
        $this->assertIsArray($log->new_values);
        $this->assertSame('invalid_credentials', $log->new_values['reason']);
        $this->assertArrayNotHasKey('password', $log->new_values);
    }

    public function test_un_identifiant_inconnu_renvoie_le_meme_message_generique(): void
    {
        $this->actingAsSpa();

        $response = $this->postJson('/api/login', [
            'username' => 'inconnu',
            'password' => 'mot-de-passe-quelconque',
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['username' => 'Identifiant ou mot de passe incorrect.']);
        $this->assertGuest('web');

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'auth.login_failed',
            'actor_username' => 'inconnu',
            'user_id' => null,
        ]);
    }

    public function test_un_compte_desactive_ne_peut_pas_ouvrir_de_session(): void
    {
        $password = $this->randomPassword();
        $user = $this->createUser(['waiter'], [
            'username' => 'serveur',
            'password' => $password,
            'is_active' => false,
        ]);

        $this->actingAsSpa();

        $response = $this->postJson('/api/login', [
            'username' => 'serveur',
            'password' => $password,
        ]);

        $response->assertStatus(403);
        $response->assertJsonPath('message', 'Ce compte est désactivé. Contactez un administrateur.');
        $this->assertGuest('web');

        $log = AuditLog::query()->where('action', 'auth.login_failed')->first();

        $this->assertNotNull($log);
        // L'utilisateur responsable est inconnu (échec de connexion) : l'entrée
        // porte l'identifiant tenté et l'entité visée, pas un acteur (DEC-013).
        $this->assertNull($log->user_id);
        $this->assertSame((string) $user->id, $log->entity_id);
        $this->assertSame('serveur', $log->actor_username);
        $this->assertIsArray($log->new_values);
        $this->assertSame('account_disabled', $log->new_values['reason']);
    }

    public function test_la_connexion_est_limitee_a_cinq_echecs_par_minute(): void
    {
        $password = $this->randomPassword();
        $this->createUser(['waiter'], ['username' => 'serveur', 'password' => $password]);

        $this->actingAsSpa();

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/login', ['username' => 'serveur', 'password' => 'incorrect-'.$i])
                ->assertStatus(422);
        }

        // 6e tentative, même avec le bon mot de passe : bloquée (DEC-012).
        $response = $this->postJson('/api/login', ['username' => 'serveur', 'password' => $password]);

        $response->assertStatus(429);
        $response->assertHeader('Retry-After');
        $response->assertJsonPath(
            'message',
            'Trop de tentatives de connexion. Veuillez réessayer dans quelques instants.',
        );
        $this->assertGuest('web');
    }

    public function test_le_spa_est_reconnu_comme_domaine_stateful_par_sanctum(): void
    {
        // La vérification CSRF elle-même est désactivée par Laravel pendant les
        // tests ; on vérifie ici que l'origine du SPA déclenche bien le groupe
        // « web » de Sanctum (session + CSRF) en conditions réelles.
        config(['sanctum.stateful' => ['localhost:5173']]);

        $spa = Request::create('/api/login', 'POST', server: ['HTTP_REFERER' => 'http://localhost:5173']);
        $autre = Request::create('/api/login', 'POST', server: ['HTTP_REFERER' => 'http://exemple.test']);

        $this->assertTrue(EnsureFrontendRequestsAreStateful::fromFrontend($spa));
        $this->assertFalse(EnsureFrontendRequestsAreStateful::fromFrontend($autre));
    }

    public function test_me_refuse_un_appel_non_authentifie_en_francais(): void
    {
        $this->getJson('/api/me')
            ->assertStatus(401)
            ->assertJsonPath('message', 'Vous devez être connecté pour accéder à cette ressource.');
    }

    public function test_la_deconnexion_ferme_la_session_et_est_auditee(): void
    {
        $password = $this->randomPassword();
        $this->createUser(['admin'], ['username' => 'admin', 'password' => $password]);

        $this->actingAsSpa();
        $this->postJson('/api/login', ['username' => 'admin', 'password' => $password])->assertOk();

        $this->postJson('/api/logout')->assertNoContent();
        $this->assertGuest('web');

        // En test, les gardes sont mis en cache entre deux requêtes : on les
        // oublie pour reproduire une requête HTTP réelle après déconnexion.
        Auth::forgetGuards();

        $this->getJson('/api/me')->assertStatus(401);

        $this->assertDatabaseHas('audit_logs', ['action' => 'auth.logout', 'actor_username' => 'admin']);
    }

    public function test_un_compte_desactive_ne_peut_plus_utiliser_l_api(): void
    {
        $user = $this->createUser(['admin'], ['username' => 'ancien_admin']);

        Sanctum::actingAs($user);

        $user->forceFill(['is_active' => false])->save();

        $this->getJson('/api/me')
            ->assertStatus(403)
            ->assertJsonPath('message', 'Ce compte est désactivé. Contactez un administrateur.');
    }

    public function test_un_utilisateur_inconnu_de_l_api_renvoie_un_message_francais(): void
    {
        $user = $this->createUser(['admin']);
        Sanctum::actingAs($user);

        $this->patchJson('/api/users/999999', ['name' => 'Personne'])
            ->assertStatus(404)
            ->assertJsonPath('message', 'La ressource demandée est introuvable.');
    }
}
