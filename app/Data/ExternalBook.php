<?php

namespace App\Data;

use App\Support\Isbn;

/**
 * Um volume do Google Books já traduzido para o vocabulário do acervo.
 */
final readonly class ExternalBook
{
    /**
     * @param  list<string>  $authors
     * @param  list<string>  $categories
     */
    public function __construct(
        public string $volumeId,
        public string $title,
        public array $authors,
        public ?string $publisher,
        public ?int $publishedYear,
        public ?int $pageCount,
        public ?string $isbn,
        public ?string $description,
        public ?string $thumbnailUrl,
        public array $categories,
    ) {}

    /**
     * @param  array<string, mixed>  $item
     */
    public static function fromApi(array $item): self
    {
        /** @var array<string, mixed> $info */
        $info = is_array($item['volumeInfo'] ?? null) ? $item['volumeInfo'] : [];

        return new self(
            volumeId: (string) ($item['id'] ?? ''),
            title: self::text($info['title'] ?? null) ?? 'Título desconhecido',
            authors: self::strings($info['authors'] ?? []),
            publisher: self::text($info['publisher'] ?? null),
            publishedYear: self::year($info['publishedDate'] ?? null),
            pageCount: is_numeric($info['pageCount'] ?? null) && (int) $info['pageCount'] > 0 ? (int) $info['pageCount'] : null,
            isbn: self::isbn($info['industryIdentifiers'] ?? []),
            description: self::description($info['description'] ?? null),
            thumbnailUrl: self::thumbnail($info['imageLinks'] ?? []),
            categories: self::strings($info['categories'] ?? []),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(): array
    {
        return [
            'volume_id' => $this->volumeId,
            'title' => $this->title,
            'authors' => $this->authors,
            'author' => $this->authors === [] ? 'Autor desconhecido' : implode(', ', $this->authors),
            'publisher' => $this->publisher,
            'published_year' => $this->publishedYear,
            'page_count' => $this->pageCount,
            'isbn' => $this->isbn,
            'isbn_formatted' => $this->isbn === null ? null : Isbn::format($this->isbn),
            'description' => $this->description,
            'thumbnail_url' => $this->thumbnailUrl,
            'categories' => $this->categories,
        ];
    }

    private static function text(mixed $value): ?string
    {
        return is_string($value) && trim($value) !== '' ? trim($value) : null;
    }

    /**
     * @return list<string>
     */
    private static function strings(mixed $values): array
    {
        if (! is_array($values)) {
            return [];
        }

        return array_values(array_filter(array_map(self::text(...), $values)));
    }

    private static function year(mixed $date): ?int
    {
        return is_string($date) && preg_match('/^(\d{4})/', $date, $m) === 1 ? (int) $m[1] : null;
    }

    private static function isbn(mixed $identifiers): ?string
    {
        if (! is_array($identifiers)) {
            return null;
        }

        $byType = [];
        foreach ($identifiers as $identifier) {
            if (is_array($identifier) && is_string($identifier['type'] ?? null) && is_string($identifier['identifier'] ?? null)) {
                $byType[$identifier['type']] = $identifier['identifier'];
            }
        }

        foreach (['ISBN_13', 'ISBN_10'] as $type) {
            if (isset($byType[$type]) && ($isbn = Isbn::normalize($byType[$type])) !== null) {
                return $isbn;
            }
        }

        return null;
    }

    /**
     * O Google devolve HTML simples nas descrições; guardamos só o texto.
     */
    private static function description(mixed $value): ?string
    {
        $text = self::text($value);

        if ($text === null) {
            return null;
        }

        $withoutCode = (string) preg_replace('#<(script|style)\b[^>]*>.*?</\1>#is', '', $text);
        $withBreaks = (string) preg_replace('#<br\s*/?>|</p>#i', "\n", $withoutCode);
        $plain = html_entity_decode(strip_tags($withBreaks), ENT_QUOTES | ENT_HTML5);

        return self::text(preg_replace("/\n{3,}/", "\n\n", $plain));
    }

    private static function thumbnail(mixed $links): ?string
    {
        if (! is_array($links)) {
            return null;
        }

        $candidates = array_values(array_filter([
            $links['thumbnail'] ?? null,
            $links['smallThumbnail'] ?? null,
        ]));
        $url = self::text($candidates[0] ?? null);

        if ($url === null || ! str_starts_with($url, 'http')) {
            return null;
        }

        $url = preg_replace('#^http://#', 'https://', $url);

        return str_replace('&edge=curl', '', (string) $url);
    }
}
