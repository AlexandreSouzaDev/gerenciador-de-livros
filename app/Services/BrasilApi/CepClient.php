<?php

namespace App\Services\BrasilApi;

use App\Data\Address;
use App\Services\Concerns\CallsExternalApi;
use Illuminate\Support\Facades\Cache;

class CepClient
{
    use CallsExternalApi;

    private const SERVICE = 'BrasilAPI (CEP)';

    private const TTL = 21600;

    public function lookup(string $cep): ?Address
    {
        $digits = (string) preg_replace('/\D/', '', $cep);

        if (strlen($digits) !== 8) {
            return null;
        }

        /** @var array<string, mixed>|null $data */
        $data = Cache::remember("brasilapi:cep:{$digits}", self::TTL, function () use ($digits): ?array {
            $json = $this->getJson(self::SERVICE, (string) config('services.brasilapi.base_url'), "cep/v2/{$digits}")?->json();

            return is_array($json) ? $json : null;
        });

        return $data === null ? null : Address::fromApi($data);
    }
}
