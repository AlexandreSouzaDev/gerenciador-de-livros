<?php

namespace App\Services\GoogleBooks;

use App\Data\ExternalBook;
use App\Services\Concerns\CallsExternalApi;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;

class GoogleBooksClient
{
    use CallsExternalApi;

    private const SERVICE = 'Google Books';

    private const SEARCH_TTL = 3600;

    private const VOLUME_TTL = 21600;

    private readonly ?string $apiKey;

    private readonly string $baseUrl;

    public function __construct()
    {
        $key = config('services.google_books.key');
        $this->apiKey = is_string($key) && $key !== '' ? $key : null;
        $this->baseUrl = (string) config('services.google_books.base_url');
    }

    /**
     * @return Collection<int, ExternalBook>
     */
    public function search(string $query, int $max = 20): Collection
    {
        $query = trim($query);

        if ($query === '') {
            return collect();
        }

        $key = 'google-books:search:'.sha1(mb_strtolower($query).'|'.$max);

        /** @var list<array<string, mixed>> $items */
        $items = Cache::remember($key, self::SEARCH_TTL, function () use ($query, $max): array {
            $response = $this->request('volumes', [
                'q' => $query,
                'maxResults' => min(max($max, 1), 40),
                'printType' => 'books',
            ]);

            $items = $response?->json('items');

            return is_array($items) ? array_values(array_filter($items, 'is_array')) : [];
        });

        return collect($items)
            ->map(fn (array $item): ExternalBook => ExternalBook::fromApi($item))
            ->filter(fn (ExternalBook $book): bool => $book->volumeId !== '')
            ->values();
    }

    public function find(string $volumeId): ?ExternalBook
    {
        if (preg_match('/^[A-Za-z0-9_-]{8,20}$/', $volumeId) !== 1) {
            return null;
        }

        /** @var array<string, mixed>|null $item */
        $item = Cache::remember("google-books:volume:{$volumeId}", self::VOLUME_TTL, function () use ($volumeId): ?array {
            $data = $this->request("volumes/{$volumeId}")?->json();

            return is_array($data) && isset($data['id']) ? $data : null;
        });

        return $item === null ? null : ExternalBook::fromApi($item);
    }

    public function findByIsbn(string $isbn): ?ExternalBook
    {
        return $this->search("isbn:{$isbn}", 1)->first();
    }

    /**
     * @param  array<string, mixed>  $query
     */
    private function request(string $path, array $query = []): ?Response
    {
        if ($this->apiKey !== null) {
            $query['key'] = $this->apiKey;
        }

        return $this->getJson(self::SERVICE, $this->baseUrl, $path, $query);
    }
}
