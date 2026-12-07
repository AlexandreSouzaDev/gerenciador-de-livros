<?php

namespace Tests\Feature\Security;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class SharedPropsTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_gets_null_user(): void
    {
        $this->get('/')->assertInertia(fn (Assert $page) => $page->where('auth.user', null));
    }

    public function test_shared_user_does_not_expose_hidden_fields(): void
    {
        $user = User::factory()->withTwoFactor()->create();

        $this->actingAs($user)
            ->get('/')
            ->assertInertia(fn (Assert $page) => $page
                ->where('auth.user.id', $user->id)
                ->where('auth.user.two_factor_enabled', true)
                ->missing('auth.user.two_factor_secret')
                ->missing('auth.user.two_factor_recovery_codes')
                ->missing('auth.user.password')
                ->missing('auth.user.remember_token')
                ->missing('auth.user.created_at'));
    }
}
