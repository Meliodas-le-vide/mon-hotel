<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Services\Audit\AuditService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use LogicException;
use Tests\TestCase;

/**
 * Journal d'audit en lecture seule (DEC-013, §18).
 */
class AuditLogsApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
    }

    public function test_l_administrateur_et_le_gerant_consultent_le_journal(): void
    {
        $admin = $this->createUser(['admin'], ['username' => 'admin']);
        $manager = $this->createUser(['manager'], ['username' => 'gerant']);

        app(AuditService::class)->log('user.created', 'user', 42, [], ['username' => 'test'], $admin);

        Sanctum::actingAs($admin);
        $this->getJson('/api/audit-logs')
            ->assertOk()
            ->assertJsonStructure([
                'data' => [[
                    'id', 'created_at', 'user', 'actor_username', 'action', 'entity', 'entity_id',
                    'old_values', 'new_values', 'ip_address', 'user_agent', 'request_id',
                ]],
                'meta' => ['current_page', 'total'],
            ]);

        Sanctum::actingAs($manager);
        $this->getJson('/api/audit-logs')->assertOk();
    }

    public function test_les_autres_roles_ne_consultent_pas_le_journal(): void
    {
        foreach (['reception', 'waiter', 'bar_manager', 'kitchen_manager'] as $roleCode) {
            $user = $this->createUser([$roleCode], ['username' => 'audit_'.$roleCode]);
            Sanctum::actingAs($user);

            $this->getJson('/api/audit-logs')->assertStatus(403);
        }
    }

    public function test_le_journal_se_filtre_par_action_utilisateur_et_periode(): void
    {
        $admin = $this->createUser(['admin'], ['username' => 'admin']);
        $other = $this->createUser(['manager'], ['username' => 'gerant']);
        $audit = app(AuditService::class);

        $audit->log('user.created', 'user', 1, [], [], $admin);
        $audit->log('auth.login', 'user', 2, [], [], $other);

        // Entrée ancienne pour tester le filtre de période.
        AuditLog::query()->create([
            'user_id' => $admin->id,
            'actor_username' => 'admin',
            'action' => 'user.activated',
            'entity' => 'user',
            'entity_id' => '1',
            'old_values' => [],
            'new_values' => [],
            'created_at' => CarbonImmutable::now('UTC')->subDays(10),
        ]);

        Sanctum::actingAs($admin);

        $this->getJson('/api/audit-logs?action=auth.login')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.action', 'auth.login');

        $this->getJson('/api/audit-logs?user='.$other->id)
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $from = CarbonImmutable::now('UTC')->subDay()->toDateString();
        $to = CarbonImmutable::now('UTC')->toDateString();
        $this->getJson('/api/audit-logs?from='.$from.'&to='.$to)
            ->assertOk()
            ->assertJsonCount(2, 'data');
    }

    public function test_une_entree_contient_le_contexte_de_requete_et_aucun_secret(): void
    {
        $admin = $this->createUser(['admin'], ['username' => 'admin']);

        Sanctum::actingAs($admin);

        $this->withHeader('X-Request-Id', 'req-audit-0001')
            ->postJson('/api/users', [
                'name' => 'Test Audit',
                'username' => 'test_audit',
                'roles' => ['waiter'],
                'password' => $secret = $this->randomPassword(),
                'password_confirmation' => $secret,
            ])->assertCreated();

        $response = $this->getJson('/api/audit-logs?action=user.created');
        $response->assertOk();

        $entry = $response->json('data.0');

        $this->assertSame('req-audit-0001', $entry['request_id']);
        $this->assertSame('127.0.0.1', $entry['ip_address']);
        $this->assertNotNull($entry['user_agent']);
        $this->assertStringEndsWith('+00:00', $entry['created_at']);
        $this->assertSame('admin', $entry['actor_username']);

        $payload = json_encode($entry);
        $this->assertIsString($payload);
        $this->assertStringNotContainsString($secret, $payload);

        foreach (['password', 'password_confirmation', 'current_password', 'token', 'access_token', 'remember_token', 'cookie', 'session_id'] as $forbidden) {
            $this->assertStringNotContainsString('"'.$forbidden.'":', $payload);
        }
    }

    public function test_chaque_reponse_de_l_api_porte_un_identifiant_de_requete(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk();
        $this->assertNotEmpty($response->headers->get('X-Request-Id'));
    }

    public function test_le_journal_est_en_lecture_seule(): void
    {
        $log = AuditLog::query()->create([
            'action' => 'user.created',
            'entity' => 'user',
            'entity_id' => '1',
            'old_values' => [],
            'new_values' => [],
            'created_at' => CarbonImmutable::now('UTC'),
        ]);

        $this->expectException(LogicException::class);
        $log->update(['action' => 'modification-interdite']);
    }
}
