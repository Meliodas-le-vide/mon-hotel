<?php

namespace Tests\Feature;

use Tests\TestCase;

/**
 * Tests de fumée de la liaison API ↔ SPA (lot 0, étape E4).
 *
 * En développement, le SPA React (http://localhost:5173) appelle l'API via le
 * proxy Vite : le navigateur envoie donc l'en-tête Origin du SPA et attend des
 * en-têtes CORS compatibles avec le cookie de session (décision DEC-005).
 */
class SpaLinkTest extends TestCase
{
    private const SPA_ORIGIN = 'http://localhost:5173';

    public function test_l_origine_du_spa_est_autorisee_avec_le_cookie_de_session(): void
    {
        $response = $this->withHeaders(['Origin' => self::SPA_ORIGIN])->getJson('/api/health');

        $response->assertOk();
        $response->assertHeader('Access-Control-Allow-Origin', self::SPA_ORIGIN);
        $response->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

    public function test_le_preflight_du_spa_est_accepte(): void
    {
        $response = $this->withHeaders([
            'Origin' => self::SPA_ORIGIN,
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'content-type,x-xsrf-token',
        ])->options('/api/health');

        $response->assertNoContent();
        $response->assertHeader('Access-Control-Allow-Origin', self::SPA_ORIGIN);
        $response->assertHeader('Access-Control-Allow-Credentials', 'true');
        $response->assertHeader('Access-Control-Allow-Methods', 'POST');
    }

    public function test_une_origine_tierce_ne_recoit_pas_son_propre_en_tete_cors(): void
    {
        // Avec une seule origine autorisée, fruitcake/php-cors renvoie toujours
        // cette origine : le navigateur refuse alors la réponse à l'origine
        // tierce, car l'en-tête ne correspond pas à son origine.
        $origineTierce = 'http://origine-non-autorisee.test';

        $response = $this->withHeaders(['Origin' => $origineTierce])->getJson('/api/health');

        $response->assertOk();
        $this->assertNotSame($origineTierce, $response->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_la_route_csrf_de_sanctum_est_disponible_pour_le_spa(): void
    {
        $response = $this->get('/sanctum/csrf-cookie');

        $response->assertNoContent();
        $response->assertCookie('XSRF-TOKEN');
    }
}
