<?php

namespace App\Http\Controllers;

use App\Exceptions\ExternalServiceUnavailable;
use App\Services\BrasilApi\CepClient;
use Illuminate\Http\JsonResponse;

class CepController extends Controller
{
    /**
     * GET /cep/{cep} — endpoint mantido da versão original (BrasilAPI).
     */
    public function show(string $cep, CepClient $client): JsonResponse
    {
        try {
            $address = $client->lookup($cep);
        } catch (ExternalServiceUnavailable) {
            return response()->json(['message' => 'Serviço de CEP indisponível.'], 503);
        }

        if ($address === null) {
            return response()->json(['message' => 'CEP não encontrado.'], 404);
        }

        return response()->json($address->toArray());
    }
}
