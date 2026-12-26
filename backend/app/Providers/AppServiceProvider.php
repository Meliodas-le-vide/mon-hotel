<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Autorisation par permissions granulaires (DEC-012, §2.3) : chaque
        // capacité demandée (ex. « users.manage ») est comparée aux codes de
        // permission portés par les rôles de l'utilisateur. Aucune capacité
        // n'est accordée par défaut.
        Gate::before(function (User $user, string $ability): ?bool {
            return $user->hasPermission($ability) ? true : null;
        });
    }
}
