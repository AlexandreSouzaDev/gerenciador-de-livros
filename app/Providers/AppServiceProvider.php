<?php

namespace App\Providers;

use Carbon\CarbonImmutable;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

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
        $this->configureDefaults();
        $this->configureRateLimiting();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        // Em dev/teste: erro em lazy loading (N+1), atributo inexistente e
        // mass assignment silencioso. Em produção, nunca derruba a página.
        Model::shouldBeStrict(! app()->isProduction());

        URL::forceHttps(app()->isProduction());

        Password::defaults(fn (): Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : Password::min(10)->letters()->numbers(),
        );
    }

    /**
     * Limites por rota pública/externa. O login (5/min) fica no FortifyServiceProvider.
     */
    protected function configureRateLimiting(): void
    {
        RateLimiter::for('suggestions', fn (Request $request) => Limit::perMinute(30)->by($request->ip()));

        RateLimiter::for('cep', fn (Request $request) => Limit::perMinute(10)->by($request->ip()));

        RateLimiter::for('downloads', fn (Request $request) => Limit::perMinute(20)->by($request->ip()));

        RateLimiter::for('google', fn (Request $request) => Limit::perMinute(20)
            ->by((string) ($request->user()?->getAuthIdentifier() ?? $request->ip())));
    }
}
