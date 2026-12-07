<?php

namespace Tests\Feature\Books;

use App\Models\Author;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use App\Services\Files\FileStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ManageBooksTest extends TestCase
{
    use RefreshDatabase;

    private User $user;

    private Author $author;

    private Category $category;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(FileStore::COVERS);
        Storage::fake(FileStore::BOOKS);

        $this->user = User::factory()->create();
        $this->author = Author::factory()->for($this->user, 'owner')->create();
        $this->category = Category::factory()->create();
    }

    /**
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function payload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Dom Casmurro',
            'author_id' => $this->author->id,
            'category_id' => $this->category->id,
            'publisher' => 'Editora Exemplo',
            'publication_year' => 1899,
            'pages' => 256,
            'isbn' => '978-0-306-40615-7',
            'synopsis' => 'Bentinho e Capitu.',
        ], $overrides);
    }

    public function test_guest_is_redirected_to_login_on_create(): void
    {
        $this->get(route('books.create'))->assertRedirect(route('login'));
        $this->post(route('books.store'), $this->payload())->assertRedirect(route('login'));
        $this->assertDatabaseCount('books', 0);
    }

    public function test_unverified_user_is_redirected_to_verification(): void
    {
        $this->actingAs(User::factory()->unverified()->create())
            ->get(route('books.create'))
            ->assertRedirect(route('verification.notice'));
    }

    public function test_create_page_lists_only_my_authors(): void
    {
        Author::factory()->create(['name' => 'Autor de Outra Editora']);

        $this->actingAs($this->user)
            ->get(route('books.create'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/form')
                ->where('book', null)
                ->has('authors', 1)
                ->where('authors.0.id', $this->author->id)
                ->has('categories'));
    }

    public function test_owner_can_create_book_with_cover_and_pdf(): void
    {
        $response = $this->actingAs($this->user)->post(route('books.store'), $this->payload([
            'cover' => UploadedFile::fake()->image('capa.jpg', 400, 600),
            'pdf' => UploadedFile::fake()->create('livro.pdf', 500, 'application/pdf'),
        ]));

        $book = Book::query()->firstOrFail();
        $response->assertRedirect(route('books.show', $book));

        $this->assertSame('9780306406157', $book->isbn);
        $this->assertSame($this->user->id, $book->user_id);
        Storage::disk(FileStore::COVERS)->assertExists((string) $book->cover_path);
        Storage::disk(FileStore::BOOKS)->assertExists((string) $book->pdf_path);
    }

    public function test_user_id_cannot_be_mass_assigned(): void
    {
        $other = User::factory()->create();

        $this->actingAs($this->user)->post(route('books.store'), $this->payload(['user_id' => $other->id]));

        $this->assertSame($this->user->id, Book::query()->firstOrFail()->user_id);
    }

    public function test_cannot_use_author_from_another_user(): void
    {
        $foreignAuthor = Author::factory()->create();

        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload(['author_id' => $foreignAuthor->id]))
            ->assertSessionHasErrors('author_id');

        $this->assertDatabaseCount('books', 0);
    }

    public function test_invalid_isbn_is_rejected(): void
    {
        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload(['isbn' => '9780306406158']))
            ->assertSessionHasErrors('isbn');
    }

    public function test_duplicate_isbn_in_other_format_is_rejected(): void
    {
        Book::factory()->create(['isbn' => '9780306406157']);

        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload(['isbn' => '0-306-40615-2']))
            ->assertSessionHasErrors('isbn');
    }

    public function test_publication_year_cannot_be_in_the_future(): void
    {
        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload(['publication_year' => (int) date('Y') + 1]))
            ->assertSessionHasErrors('publication_year');
    }

    public function test_pdf_over_20mb_returns_validation_error(): void
    {
        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload([
                'pdf' => UploadedFile::fake()->create('grande.pdf', 20481, 'application/pdf'),
            ]))
            ->assertSessionHasErrors('pdf');

        $this->assertDatabaseCount('books', 0);
    }

    public function test_cover_must_be_an_image_with_minimum_size(): void
    {
        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload([
                'cover' => UploadedFile::fake()->image('mini.jpg', 50, 50),
            ]))
            ->assertSessionHasErrors('cover');

        $this->actingAs($this->user)
            ->post(route('books.store'), $this->payload([
                'cover' => UploadedFile::fake()->create('capa.jpg.php', 10, 'application/x-php'),
            ]))
            ->assertSessionHasErrors('cover');
    }

    public function test_other_user_gets_403_on_edit_update_and_delete(): void
    {
        $book = Book::factory()->create();

        $this->actingAs($this->user)->get(route('books.edit', $book))->assertForbidden();
        $this->actingAs($this->user)->put(route('books.update', $book), $this->payload())->assertForbidden();
        $this->actingAs($this->user)->delete(route('books.destroy', $book))->assertForbidden();
        $this->assertModelExists($book);
    }

    public function test_update_replaces_cover_and_deletes_old_file(): void
    {
        $this->actingAs($this->user)->post(route('books.store'), $this->payload([
            'cover' => UploadedFile::fake()->image('capa.jpg', 400, 600),
        ]));
        $book = Book::query()->firstOrFail();
        $oldCover = (string) $book->cover_path;

        $this->actingAs($this->user)
            ->put(route('books.update', $book), $this->payload([
                'title' => 'Memórias Póstumas',
                'cover' => UploadedFile::fake()->image('nova.png', 400, 600),
            ]))
            ->assertRedirect(route('books.show', $book));

        $book->refresh();
        $this->assertSame('Memórias Póstumas', $book->title);
        $this->assertNotSame($oldCover, $book->cover_path);
        Storage::disk(FileStore::COVERS)->assertMissing($oldCover);
        Storage::disk(FileStore::COVERS)->assertExists((string) $book->cover_path);
    }

    public function test_update_can_remove_cover(): void
    {
        $this->actingAs($this->user)->post(route('books.store'), $this->payload([
            'cover' => UploadedFile::fake()->image('capa.jpg', 400, 600),
        ]));
        $book = Book::query()->firstOrFail();
        $cover = (string) $book->cover_path;

        $this->actingAs($this->user)->put(route('books.update', $book), $this->payload(['remove_cover' => true]));

        $this->assertNull($book->fresh()?->cover_path);
        Storage::disk(FileStore::COVERS)->assertMissing($cover);
    }

    public function test_update_keeps_same_isbn_without_unique_error(): void
    {
        $this->actingAs($this->user)->post(route('books.store'), $this->payload());
        $book = Book::query()->firstOrFail();

        $this->actingAs($this->user)
            ->put(route('books.update', $book), $this->payload(['isbn' => '0306406152']))
            ->assertSessionHasNoErrors();
    }

    public function test_delete_book_removes_files(): void
    {
        $this->actingAs($this->user)->post(route('books.store'), $this->payload([
            'cover' => UploadedFile::fake()->image('capa.jpg', 400, 600),
            'pdf' => UploadedFile::fake()->create('livro.pdf', 100, 'application/pdf'),
        ]));
        $book = Book::query()->firstOrFail();

        $this->actingAs($this->user)
            ->delete(route('books.destroy', $book))
            ->assertRedirect(route('dashboard'));

        $this->assertModelMissing($book);
        Storage::disk(FileStore::COVERS)->assertMissing((string) $book->cover_path);
        Storage::disk(FileStore::BOOKS)->assertMissing((string) $book->pdf_path);
    }

    public function test_dashboard_shows_only_my_books_and_stats(): void
    {
        Book::factory()->count(2)->for($this->user, 'owner')->for($this->author)->create();
        Book::factory()->create();

        $this->actingAs($this->user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('dashboard')
                ->where('stats.books', 2)
                ->where('stats.authors', 1)
                ->has('books', 2)
                ->has('authors', 1));
    }
}
