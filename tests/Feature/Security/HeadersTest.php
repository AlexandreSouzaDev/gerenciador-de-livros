<?php

namespace Tests\Feature\Security;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HeadersTest extends TestCase
{
    use RefreshDatabase;

    public function test_security_headers_present_on_pages_and_json(): void
    {
        foreach (['/', '/books/suggestions?q=ab'] as $uri) {
            $this->get($uri)
                ->assertHeader('X-Content-Type-Options', 'nosniff')
                ->assertHeader('X-Frame-Options', 'DENY')
                ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
                ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
                ->assertHeader('Content-Security-Policy');
        }
    }

    public function test_csp_script_src_has_nonce_and_no_unsafe_inline(): void
    {
        $response = $this->get('/');
        $csp = (string) $response->headers->get('Content-Security-Policy');

        $this->assertMatchesRegularExpression("/script-src 'self' 'nonce-[A-Za-z0-9+\\/=]+'/", $csp);
        preg_match('/script-src[^;]*/', $csp, $scriptSrc);
        $this->assertStringNotContainsString('unsafe-inline', $scriptSrc[0]);
        $this->assertStringContainsString("frame-ancestors 'none'", $csp);
        $this->assertStringContainsString("object-src 'none'", $csp);
        $this->assertStringContainsString('https://books.google.com', $csp);
    }

    public function test_inline_theme_script_carries_the_nonce(): void
    {
        $response = $this->get('/');
        preg_match("/'nonce-([^']+)'/", (string) $response->headers->get('Content-Security-Policy'), $match);

        $response->assertSee('<script nonce="'.$match[1].'">', false);
    }

    public function test_hsts_only_in_production(): void
    {
        $this->get('/')->assertHeaderMissing('Strict-Transport-Security');

        $this->app->detectEnvironment(fn () => 'production');
        $this->get('/')->assertHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
}
