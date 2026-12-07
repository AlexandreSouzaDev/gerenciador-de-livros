<?php

namespace App\Exceptions;

use RuntimeException;

/**
 * Um serviço externo (Google Books, BrasilAPI) não respondeu a tempo ou
 * recusou o pedido. A mensagem é segura para mostrar ao usuário: nunca
 * carrega URL, chave de API ou detalhes da resposta.
 */
class ExternalServiceUnavailable extends RuntimeException
{
    public function __construct(public readonly string $service)
    {
        parent::__construct("O serviço {$service} está indisponível no momento. Tente novamente em instantes.");
    }
}
