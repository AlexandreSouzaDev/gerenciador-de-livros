<?php

namespace App\Http\Resources;

use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Converte um paginator em {data, links, meta} — o formato padrão de
 * coleção paginada do Laravel, tipado como Paginated<T> no front.
 */
final class Paginated
{
    /**
     * @param  LengthAwarePaginator<int, mixed>  $paginator
     * @param  class-string<JsonResource>  $resource
     * @return array<string, mixed>
     */
    public static function from(LengthAwarePaginator $paginator, string $resource): array
    {
        /** @var array<string, mixed> $payload */
        $payload = $resource::collection($paginator)->response()->getData(true);

        return $payload;
    }
}
