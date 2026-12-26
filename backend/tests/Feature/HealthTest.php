<?php

namespace Tests\Feature;

use Tests\TestCase;

/**
 * Tests de fumée du socle (lot 0) : l'application et l'API répondent.
 */
class HealthTest extends TestCase
{
    public function test_la_route_de_sante_de_l_application_repond(): void
    {
        $this->get('/up')->assertOk();
    }

    public function test_le_point_de_sante_de_l_api_repond_en_json(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk();
        $response->assertJsonStructure(['application', 'status', 'timezone', 'timestamp']);
        $response->assertJsonPath('status', 'ok');
    }
}
