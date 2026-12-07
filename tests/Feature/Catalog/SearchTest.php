<?php

namespace Tests\Feature\Catalog;

use App\Models\Author;
use App\Models\Book;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\External\GoogleBooksClientTest;
use Tests\TestCase;

class SearchTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
    }

    public function test_search_finds_by_title_author_and_isbn(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => []])]);
        $author = Author::factory()->create(['name' => 'Machado de Assis']);
        $book = Book::factory()->for($author->owner, 'owner')->for($author)->create([
            'title' => 'Dom Casmurro',
            'isbn' => '9780306406157',
        ]);
        Book::factory()->create(['title' => 'Outro livro']);

        foreach (['casmurro', 'machado', '978-0-306-40615-7', '0306406152'] as $query) {
            $this->get(route('books.search', ['query' => $query]))
                ->assertOk()
                ->assertInertia(fn (Assert $page) => $page
                    ->component('books/search')
                    ->has('local.data', 1)
                    ->where('local.data.0.id', $book->id));
        }
    }

    public function test_search_escapes_like_wildcards(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => []])]);
        Book::factory()->count(3)->create();
        Book::factory()->create(['title' => '100% Brasileiro']);

        $this->get(route('books.search', ['query' => '%%']))
            ->assertInertia(fn (Assert $page) => $page->has('local.data', 0));

        $this->get(route('books.search', ['query' => '100%']))
            ->assertInertia(fn (Assert $page) => $page->has('local.data', 1));
    }

    public function test_search_requires_a_reasonable_query(): void
    {
        $this->get(route('books.search', ['query' => 'a']))->assertSessionHasErrors('query');
        $this->get(route('books.search', ['query' => str_repeat('a', 121)]))->assertSessionHasErrors('query');
    }

    public function test_search_loads_google_results_as_deferred_prop(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => [GoogleBooksClientTest::volume()]])]);

        $this->get(route('books.search', ['query' => 'google']))
            ->assertInertia(fn (Assert $page) => $page
                ->missing('google')
                ->loadDeferredProps(fn (Assert $reload) => $reload
                    ->where('google.unavailable', false)
                    ->has('google.items', 1)
                    ->where('google.items.0.volume_id', 'zyTCAlFPjgYC')));
    }

    public function test_search_shows_local_results_when_google_is_down(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response('', 503)]);
        Book::factory()->create(['title' => 'Vidas Secas']);

        $this->get(route('books.search', ['query' => 'vidas']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('local.data', 1)
                ->loadDeferredProps(fn (Assert $reload) => $reload
                    ->where('google.unavailable', true)
                    ->has('google.items', 0)));
    }

    public function test_suggestions_return_json_from_local_catalog_only(): void
    {
        Http::fake();
        Book::factory()->create(['title' => 'Grande Sertão: Veredas']);

        $this->getJson(route('books.suggestions', ['q' => 'sertão']))
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.title', 'Grande Sertão: Veredas')
            ->assertJsonStructure(['data' => [['id', 'title', 'author', 'cover_url', 'url']]]);

        $this->getJson(route('books.suggestions', ['q' => 'x']))->assertOk()->assertJsonCount(0, 'data');
        Http::assertNothingSent();
    }

    public function test_suggestions_are_rate_limited(): void
    {
        for ($i = 0; $i < 30; $i++) {
            $this->getJson(route('books.suggestions', ['q' => 'ab']))->assertOk();
        }

        $this->getJson(route('books.suggestions', ['q' => 'ab']))->assertTooManyRequests();
    }
}
