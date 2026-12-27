<?php

use App\Http\Controllers\Api\AccountPasswordController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\AvailabilityController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\PermissionController;
use App\Http\Controllers\Api\ProfileController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\RoleController;
use App\Http\Controllers\Api\RoomCategoryController;
use App\Http\Controllers\Api\RoomController;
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

        // Chambres (lot 2, DEC-015 et DEC-016) : lecture, modification, état.
        Route::middleware('can:rooms.view')->group(function (): void {
            Route::get('/rooms', [RoomController::class, 'index'])->name('api.rooms.index');
            Route::get('/room-categories', [RoomCategoryController::class, 'index'])->name('api.room-categories.index');
        });

        Route::middleware('can:rooms.manage')->group(function (): void {
            Route::patch('/rooms/{room}', [RoomController::class, 'update'])->name('api.rooms.update');
        });

        Route::middleware('can:rooms.status')->group(function (): void {
            Route::post('/rooms/{room}/status', [RoomController::class, 'changeStatus'])->name('api.rooms.status');
        });

        // Mon profil (lot 3, DEC-021) : e-mail et téléphone modifiables par
        // l'utilisateur connecté ; nom et rôles en lecture seule.
        Route::patch('/profile', [ProfileController::class, 'update'])->name('api.profile.update');

        // Clients et réservations (lot 3, DEC-021 ; matrice §2.3).
        Route::middleware('can:clients.manage')->group(function (): void {
            Route::get('/clients', [ClientController::class, 'index'])->name('api.clients.index');
            Route::post('/clients', [ClientController::class, 'store'])->name('api.clients.store');
            Route::get('/clients/{client}', [ClientController::class, 'show'])->name('api.clients.show');
            Route::patch('/clients/{client}', [ClientController::class, 'update'])->name('api.clients.update');
        });

        Route::middleware('can:reservations.manage')->group(function (): void {
            Route::get('/reservations', [ReservationController::class, 'index'])->name('api.reservations.index');
            Route::post('/reservations', [ReservationController::class, 'store'])->name('api.reservations.store');
            Route::get('/reservations/{reservation}', [ReservationController::class, 'show'])->name('api.reservations.show');
            Route::patch('/reservations/{reservation}', [ReservationController::class, 'update'])->name('api.reservations.update');
            Route::post('/reservations/{reservation}/cancel', [ReservationController::class, 'cancel'])->name('api.reservations.cancel');
            Route::post('/reservations/{reservation}/no-show', [ReservationController::class, 'markNoShow'])->name('api.reservations.no-show');
            Route::get('/availability', [AvailabilityController::class, 'index'])->name('api.availability.index');
        });
    });
});
