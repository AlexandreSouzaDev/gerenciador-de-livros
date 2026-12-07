<?php

namespace Tests\Feature\Catalog;

use App\Models\Author;
use App\Models\Book;
use App\Models\User;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\External\GoogleBooksClientTest;
use Tests\TestCase;

class ExternalBookTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Http::preventStrayRequests();
        $this->seed(CategorySeeder::class);
    }

    public function test_non_numeric_book_id_renders_google_volume(): void
    {
        Http::fake(['www.googleapis.com/books/v1/volumes/zyTCAlFPjgYC*' => Http::response(GoogleBooksClientTest::volume())]);

        $this->get('/books/zyTCAlFPjgYC')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/external')
                ->where('book.title', 'The Google Story')
                ->where('localBookId', null));
    }

    public function test_unknown_volume_returns_404(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['error' => []], 404)]);

        $this->get('/books/naoexiste12')->assertNotFound();
    }

    public function test_google_outage_on_volume_page_returns_503(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response('', 500)]);

        $this->get('/books/zyTCAlFPjgYC')->assertServiceUnavailable();
    }

    public function test_import_creates_book_owned_by_user(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(GoogleBooksClientTest::volume())]);
        $user = User::factory()->create();

        $this->actingAs($user)->post(route('books.importFromGoogle', 'zyTCAlFPjgYC'))
            ->assertRedirect(route('books.edit', Book::query()->firstOrFail()));

        $book = Book::query()->with(['author', 'category'])->firstOrFail();
        $this->assertSame($user->id, $book->user_id);
        $this->assertSame($user->id, $book->author->user_id);
        $this->assertSame('David A. Vise', $book->author->name);
        $this->assertSame('administracao-e-negocios', $book->category->slug);
        $this->assertSame('9780306406157', $book->isbn);
        $this->assertStringStartsWith('external:https://', (string) $book->cover_path);
    }

    public function test_import_reuses_existing_author_with_same_name(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(GoogleBooksClientTest::volume())]);
        $user = User::factory()->create();
        $author = Author::factory()->for($user, 'owner')->create(['name' => 'David A. Vise']);

        $this->actingAs($user)->post(route('books.importFromGoogle', 'zyTCAlFPjgYC'));

        $this->assertSame(1, $user->authors()->count());
        $this->assertSame($author->id, Book::query()->firstOrFail()->author_id);
    }

    public function test_import_rejects_isbn_already_in_catalog(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(GoogleBooksClientTest::volume())]);
        Book::factory()->create(['isbn' => '9780306406157']);

        $this->actingAs(User::factory()->create())
            ->post(route('books.importFromGoogle', 'zyTCAlFPjgYC'))
            ->assertSessionHasErrors('volume');
    }

    public function test_guest_cannot_import(): void
    {
        Http::fake();

        $this->post(route('books.importFromGoogle', 'zyTCAlFPjgYC'))->assertRedirect(route('login'));
        Http::assertNothingSent();
    }

    public function test_isbn_lookup_returns_prefill_data(): void
    {
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => [GoogleBooksClientTest::volume()]])]);

        $this->actingAs(User::factory()->create())
            ->getJson(route('books.lookup', ['isbn' => '0-306-40615-2']))
            ->assertOk()
            ->assertJsonPath('data.title', 'The Google Story')
            ->assertJsonPath('data.category_slug', 'administracao-e-negocios');
    }

    public function test_isbn_lookup_returns_404_and_409(): void
    {
        $user = User::factory()->create();
        Http::fake(['www.googleapis.com/*' => Http::response(['items' => []])]);

        $this->actingAs($user)->getJson(route('books.lookup', ['isbn' => '9780306406157']))->assertNotFound();

        Book::factory()->create(['isbn' => '9780306406157']);
        $this->actingAs($user)->getJson(route('books.lookup', ['isbn' => '9780306406157']))->assertStatus(409);

        $this->actingAs($user)->getJson(route('books.lookup', ['isbn' => '123']))->assertUnprocessable();
    }
}
