<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DemoUsersSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

/**
 * Comptes de démonstration locaux (DEC-012) : un compte fictif par rôle,
 * mots de passe lus dans l'environnement, rien en production ni sans variable.
 */
class DemoUsersSeederTest extends TestCase
{
    use RefreshDatabase;

    /**
     * @var list<string>
     */
    private array $envVars = [
        'DEMO_ADMIN_PASSWORD',
        'DEMO_MANAGER_PASSWORD',
        'DEMO_RECEPTION_PASSWORD',
        'DEMO_WAITER_PASSWORD',
        'DEMO_BAR_MANAGER_PASSWORD',
        'DEMO_KITCHEN_MANAGER_PASSWORD',
    ];

    /**
     * Neutralise les variables de démonstration éventuellement présentes dans
     * backend/.env (les tests ne dépendent pas des valeurs locales, qui ne sont
     * jamais lues ni affichées).
     */
    private function clearDemoEnv(): void
    {
        foreach ($this->envVars as $var) {
            unset($_ENV[$var], $_SERVER[$var]);
            putenv($var.'=');
        }
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->seedRolesAndPermissions();
        $this->clearDemoEnv();
    }

    protected function tearDown(): void
    {
        $this->clearDemoEnv();

        parent::tearDown();
    }

    public function test_aucun_compte_n_est_cree_sans_variable_d_environnement(): void
    {
        $this->seed(DemoUsersSeeder::class);

        $this->assertSame(0, User::query()->count());
    }

    public function test_un_compte_par_role_est_cree_avec_le_mot_de_passe_de_l_environnement(): void
    {
        $passwords = [];

        foreach (DemoUsersSeeder::accounts() as $account) {
            $passwords[$account['username']] = $this->randomPassword();
            $_ENV[$account['env']] = $passwords[$account['username']];
            $_SERVER[$account['env']] = $passwords[$account['username']];
            putenv($account['env'].'='.$passwords[$account['username']]);
        }

        $this->seed(DemoUsersSeeder::class);

        $this->assertSame(count(DemoUsersSeeder::accounts()), User::query()->count());

        foreach (DemoUsersSeeder::accounts() as $account) {
            $user = User::query()->where('username', $account['username'])->firstOrFail();

            $this->assertTrue($user->is_active);
            $this->assertTrue($user->must_change_password);
            $this->assertNull($user->email);
            $this->assertTrue($user->hasRole($account['role']));
            $this->assertTrue(Hash::check($passwords[$account['username']], $user->password));
        }
    }

    public function test_aucun_compte_n_est_cree_en_production(): void
    {
        putenv('DEMO_ADMIN_PASSWORD='.$this->randomPassword());
        $this->app['env'] = 'production';

        // Appel direct du seeder : la commande db:seed demande une confirmation
        // interactive en production.
        (new DemoUsersSeeder)->run();

        $this->assertSame(0, User::query()->count());
    }
}
