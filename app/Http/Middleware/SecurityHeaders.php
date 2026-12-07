<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Vite;
use Symfony\Component\HttpFoundation\Response;

/**
 * Cabeçalhos de segurança em todas as respostas.
 *
 * A CSP só permite scripts do próprio site com nonce (gerado por requisição
 * e aplicado pelo Vite às tags que ele emite). Em desenvolvimento, com o
 * Vite rodando, o servidor de HMR é liberado.
 */
class SecurityHeaders
{
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = Vite::useCspNonce();

        /** @var Response $response */
        $response = $next($request);

        $headers = $response->headers;
        $headers->set('Content-Security-Policy', $this->contentSecurityPolicy($nonce));
        $headers->set('X-Content-Type-Options', 'nosniff');
        $headers->set('X-Frame-Options', 'DENY');
        $headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        $headers->set('Cross-Origin-Opener-Policy', 'same-origin');

        if (app()->isProduction()) {
            $headers->set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
        }

        return $response;
    }

    private function contentSecurityPolicy(string $nonce): string
    {
        $dev = $this->viteDevServer();
        $images = array_filter(['https://books.google.com', 'https://*.googleusercontent.com', $this->mediaHost()]);

        $directives = [
            'default-src' => ["'self'"],
            'script-src' => array_filter(["'self'", "'nonce-{$nonce}'", $dev]),
            'style-src' => array_filter(["'self'", "'unsafe-inline'", $dev]),
            'img-src' => ["'self'", 'data:', 'blob:', ...$images],
            'font-src' => array_filter(["'self'", 'data:', $dev]),
            'connect-src' => array_filter(["'self'", $dev, $dev === null ? null : preg_replace('#^http#', 'ws', $dev)]),
            'frame-ancestors' => ["'none'"],
            'base-uri' => ["'self'"],
            'form-action' => ["'self'"],
            'object-src' => ["'none'"],
        ];

        $policy = collect($directives)
            ->map(fn (array $sources, string $directive): string => $directive.' '.implode(' ', $sources))
            ->implode('; ');

        return app()->isProduction() ? $policy.'; upgrade-insecure-requests' : $policy;
    }

    /**
     * Origem do servidor do Vite quando `npm run dev` está ativo (arquivo public/hot).
     */
    private function viteDevServer(): ?string
    {
        if (app()->isProduction() || ! Vite::isRunningHot()) {
            return null;
        }

        $url = trim((string) @file_get_contents(public_path('hot')));
        $parts = parse_url($url);

        if (! is_array($parts) || ! isset($parts['scheme'], $parts['host'])) {
            return null;
        }

        $host = str_contains($parts['host'], ':') && ! str_starts_with($parts['host'], '[')
            ? '['.$parts['host'].']'
            : $parts['host'];

        return $parts['scheme'].'://'.$host.(isset($parts['port']) ? ':'.$parts['port'] : '');
    }

    /**
     * Host do bucket quando a mídia está no S3 (capas servidas de lá).
     */
    private function mediaHost(): ?string
    {
        $url = config('filesystems.disks.covers.url');

        if (! is_string($url) || ! str_starts_with($url, 'https://')) {
            return null;
        }

        $host = parse_url($url, PHP_URL_HOST);

        return is_string($host) ? 'https://'.$host : null;
    }
}
