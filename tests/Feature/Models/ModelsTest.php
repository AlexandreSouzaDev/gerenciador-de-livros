<?php

namespace Tests\Feature\Models;

use App\Models\Author;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Database\Seeders\CategorySeeder;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ModelsTest extends TestCase
{
    use RefreshDatabase;

    public function test_author_with_books_cannot_be_deleted_at_database_level(): void
    {
        $book = Book::factory()->create();

        $this->expectException(QueryException::class);

        $book->author->delete();
    }

    public function test_isbn_is_normalized_on_save(): void
    {
        $book = Book::factory()->create(['isbn' => '0-306-40615-2']);

        $this->assertSame('9780306406157', $book->fresh()->isbn);
    }

    public function test_book_factory_keeps_author_and_book_with_the_same_owner(): void
    {
        $book = Book::factory()->create();

        $this->assertSame($book->user_id, $book->author->user_id);
    }

    public function test_relations_are_wired(): void
    {
        $user = User::factory()->create();
        $author = Author::factory()->for($user, 'owner')->create();
        Book::factory()->count(2)->for($user, 'owner')->for($author)->create();

        $this->assertCount(2, $user->books);
        $this->assertCount(1, $user->authors);
        $this->assertCount(2, $author->books);
        $this->assertInstanceOf(Category::class, $author->books->first()->category);
    }

    public function test_category_seeder_creates_all_groups(): void
    {
        $this->seed(CategorySeeder::class);

        $this->assertSame(
            ['literatura', 'outros', 'tecnicos'],
            Category::query()->distinct()->orderBy('group')->pluck('group')->all(),
        );
        $this->assertTrue(Category::query()->where('slug', 'outros')->exists());
        $this->assertSame(count(config('catalog.categories')), Category::query()->count());
    }

    public function test_category_seeder_is_idempotent(): void
    {
        $this->seed(CategorySeeder::class);
        $this->seed(CategorySeeder::class);

        $this->assertSame(count(config('catalog.categories')), Category::query()->count());
    }
}
