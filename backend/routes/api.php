<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes de l'API (préfixe /api)
|--------------------------------------------------------------------------
|
| Lot 0 : seule la route de santé est exposée. Les routes métier seront
| ajoutées lot par lot, toujours protégées par authentification et
| permissions (cahier des charges §16).
|
*/

Route::get('/health', function () {
    return response()->json([
        'application' => config('app.name'),
        'status' => 'ok',
        'timezone' => config('app.timezone'),
        'timestamp' => now()->toIso8601String(),
    ]);
});
