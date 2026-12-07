<?php

namespace Tests\Feature\External;

use App\Data\ExternalBook;
use App\Exceptions\ExternalServiceUnavailable;
use App\Services\GoogleBooks\GoogleBooksClient;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Tests\TestCase;

class GoogleBooksClientTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
        config()->set('services.google_books.key', null);
    }

    /**
     * @return array<string, mixed>
     */
    public static function volume(string $id = 'zyTCAlFPjgYC'): array
    {
        return [
            'id' => $id,
            'volumeInfo' => [
                'title' => 'The Google Story',
                'authors' => ['David A. Vise', 'Mark Malseed'],
                'publisher' => 'Random House',
                'publishedDate' => '2005-11-15',
                'description' => 'Uma história do Google.',
                'industryIdentifiers' => [
                    ['type' => 'ISBN_10', 'identifier' => '0306406152'],
                    ['type' => 'ISBN_13', 'identifier' => '9780306406157'],
                ],
                'pageCount' => 207,
                'categories' => ['Business & Economics'],
                'imageLinks' => ['thumbnail' => 'http://books.google.com/books/content?id=zyTCAlFPjgYC&printsec=frontcover&img=1&zoom=1&edge=curl'],
            ],
        ];
    }

    public function test_search_maps_items_to_external_books(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => [self::volume()]])]);

        $results = app(GoogleBooksClient::class)->search('google');

        $this->assertCount(1, $results);
        $book = $results->first();
        $this->assertInstanceOf(ExternalBook::class, $book);
        $this->assertSame('The Google Story', $book->title);
        $this->assertSame(['David A. Vise', 'Mark Malseed'], $book->authors);
        $this->assertSame('9780306406157', $book->isbn);
        $this->assertSame(2005, $book->publishedYear);
        $this->assertStringStartsWith('https://', (string) $book->thumbnailUrl);
        $this->assertStringNotContainsString('edge=curl', (string) $book->thumbnailUrl);
    }

    public function test_search_without_items_returns_empty_collection(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['totalItems' => 0])]);

        $this->assertCount(0, app(GoogleBooksClient::class)->search('nada'));
    }

    public function test_sends_api_key_only_when_configured(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => []])]);

        app(GoogleBooksClient::class)->search('sem chave');
        Http::assertSent(fn (Request $request) => ! str_contains($request->url(), 'key='));

        config()->set('services.google_books.key', 'abc');
        app(GoogleBooksClient::class)->search('com chave');
        Http::assertSent(fn (Request $request) => str_contains($request->url(), 'key=abc'));
    }

    public function test_rate_limit_throws_unavailable_without_leaking_key(): void
    {
        config()->set('services.google_books.key', 'segredo-123');
        Http::fake(['www.googleapis.com/*' => Http::response(['error' => 'quota'], 429)]);
        Log::spy();

        try {
            app(GoogleBooksClient::class)->search('qualquer');
            $this->fail('Deveria lançar ExternalServiceUnavailable.');
        } catch (ExternalServiceUnavailable $e) {
            $this->assertStringNotContainsString('segredo-123', $e->getMessage());
        }

        Log::shouldHaveReceived('warning')->withArgs(function (string $message, array $context = []) {
            return ! str_contains($message.json_encode($context), 'segredo-123');
        });
    }

    public function test_server_error_throws_unavailable(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response('', 503)]);

        $this->expectException(ExternalServiceUnavailable::class);

        app(GoogleBooksClient::class)->search('qualquer');
    }

    public function test_results_are_cached(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => [self::volume()]])]);

        app(GoogleBooksClient::class)->search('Google');
        app(GoogleBooksClient::class)->search('  google ');

        Http::assertSentCount(1);
    }

    public function test_find_returns_volume_or_null_on_404(): void
    {
        Http::fake([
            'www.googleapis.com/books/v1/volumes/zyTCAlFPjgYC*' => Http::response(self::volume()),
            'www.googleapis.com/books/v1/volumes/naoexiste1*' => Http::response(['error' => []], 404),
        ]);

        $client = app(GoogleBooksClient::class);

        $this->assertSame('zyTCAlFPjgYC', $client->find('zyTCAlFPjgYC')?->volumeId);
        $this->assertNull($client->find('naoexiste1'));
    }

    public function test_find_rejects_malformed_ids_without_calling_the_api(): void
    {
        Http::fake();

        $this->assertNull(app(GoogleBooksClient::class)->find('../../etc'));
        Http::assertNothingSent();
    }

    public function test_find_by_isbn_queries_with_isbn_prefix(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => [self::volume()]])]);

        $book = app(GoogleBooksClient::class)->findByIsbn('9780306406157');

        $this->assertSame('9780306406157', $book?->isbn);
        Http::assertSent(fn (Request $request) => ($request->data()['q'] ?? null) === 'isbn:9780306406157');
    }
}
