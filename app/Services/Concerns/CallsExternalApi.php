<?php

namespace App\Services\Concerns;

use App\Exceptions\ExternalServiceUnavailable;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

/**
 * Política única para chamadas externas: TLS sempre verificado (padrão do
 * cliente HTTP), timeout curto, duas novas tentativas em falha de rede/5xx
 * e logs que nunca incluem a URL completa (ela pode carregar a chave da API).
 */
trait CallsExternalApi
{
    /**
     * Devolve a resposta de sucesso, ou null quando o recurso não existe
     * (400/404). Lança ExternalServiceUnavailable em 429, 5xx ou rede.
     *
     * @param  array<string, mixed>  $query
     */
    protected function getJson(string $service, string $baseUrl, string $path, array $query = []): ?Response
    {
        try {
            $response = Http::baseUrl($baseUrl)
                ->acceptJson()
                ->connectTimeout(3)
                ->timeout(5)
                ->retry(2, 200, fn (Throwable $e): bool => $e instanceof ConnectionException
                    || ($e instanceof RequestException && $e->response->serverError()), throw: false)
                ->get($path, $query);
        } catch (ConnectionException) {
            $this->logUnavailable($service, $path, null);

            throw new ExternalServiceUnavailable($service);
        }

        if ($response->successful()) {
            return $response;
        }

        if (in_array($response->status(), [400, 404], true)) {
            return null;
        }

        $this->logUnavailable($service, $path, $response->status());

        throw new ExternalServiceUnavailable($service);
    }

    private function logUnavailable(string $service, string $path, ?int $status): void
    {
        Log::warning('Serviço externo indisponível', [
            'service' => $service,
            'path' => $path,
            'status' => $status,
        ]);
    }
}
