<?php

use App\Http\Controllers\Api\AccountPasswordController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Routes de l'API (préfixe /api)
|--------------------------------------------------------------------------
|
| Lot 0 : point de santé. Lot 1 : comptes, rôles, permissions, audit
| (DEC-012 à DEC-014). Chaque route métier est protégée par l'authentification
| Sanctum puis par une permission granulaire vérifiée côté Laravel (§2.3).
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

Route::post('/login', [AuthController::class, 'login'])->name('api.login');

Route::middleware(['auth:sanctum', 'account.active'])->group(function (): void {
    Route::post('/logout', [AuthController::class, 'logout'])->name('api.logout');
    Route::get('/me', [AuthController::class, 'me'])->name('api.me');
    Route::put('/password', [AccountPasswordController::class, 'update'])->name('api.password.update');

    // Tant que le mot de passe temporaire n'est pas changé, ces routes répondent 403.
    Route::middleware('password.changed')->group(function (): void {
        Route::middleware('can:users.manage')->group(function (): void {
            Route::get('/users', [UserController::class, 'index'])->name('api.users.index');
            Route::post('/users', [UserController::class, 'store'])->name('api.users.store');
            Route::patch('/users/{user}', [UserController::class, 'update'])->name('api.users.update');
            Route::post('/users/{user}/activate', [UserController::class, 'activate'])->name('api.users.activate');
            Route::post('/users/{user}/deactivate', [UserController::class, 'deactivate'])->name('api.users.deactivate');
            Route::post('/users/{user}/password', [UserController::class, 'resetPassword'])->name('api.users.password');
        });

        Route::middleware('can:roles.manage')->group(function (): void {
            Route::get('/roles', [RoleController::class, 'index'])->name('api.roles.index');
            Route::get('/permissions', [PermissionController::class, 'index'])->name('api.permissions.index');
            Route::put('/roles/{role}/permissions', [RoleController::class, 'updatePermissions'])->name('api.roles.permissions');
        });

        Route::middleware('can:audit.view')->group(function (): void {
            Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('api.audit-logs.index');
        });
    });
});
