<?php

namespace Tests\Feature\External;

use App\Data\Address;
use App\Exceptions\ExternalServiceUnavailable;
use App\Services\BrasilApi\CepClient;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class CepClientTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
    }

    public function test_cep_lookup_returns_address(): void
    {
        Http::fake(['brasilapi.com.br/api/cep/v2/29010000' => Http::response([
            'cep' => '29010000',
            'state' => 'ES',
            'city' => 'Vitória',
            'neighborhood' => 'Centro',
            'street' => 'Avenida Jerônimo Monteiro',
        ])]);

        $address = app(CepClient::class)->lookup('29010-000');

        $this->assertInstanceOf(Address::class, $address);
        $this->assertSame('Vitória', $address->city);
        $this->assertSame('ES', $address->state);
        $this->assertSame('29010000', $address->cep);
    }

    public function test_cep_not_found_returns_null(): void
    {
        Http::fake(['brasilapi.com.br/*' => Http::response(['message' => 'not found'], 404)]);

        $this->assertNull(app(CepClient::class)->lookup('00000000'));
    }

    public function test_malformed_cep_returns_null_without_request(): void
    {
        Http::fake();

        $this->assertNull(app(CepClient::class)->lookup('123'));
        Http::assertNothingSent();
    }

    public function test_server_error_throws_unavailable(): void
    {
        Http::fake(['brasilapi.com.br/*' => Http::response('', 502)]);

        $this->expectException(ExternalServiceUnavailable::class);

        app(CepClient::class)->lookup('29010000');
    }
}
