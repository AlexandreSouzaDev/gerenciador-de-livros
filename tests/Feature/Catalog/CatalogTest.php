<?php

namespace Tests\Feature\Catalog;

use App\Models\Author;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class CatalogTest extends TestCase
{
    use RefreshDatabase;

    public function test_home_shows_shelves_and_real_stats(): void
    {
        Book::factory()->count(3)->create();

        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('home')
                ->has('recent', 3)
                ->has('featured')
                ->has('categories')
                ->where('stats.books', 3)
                ->where('stats.authors', 3)
                ->where('stats.publishers', 3));
    }

    public function test_catalog_is_public_and_paginated(): void
    {
        Book::factory()->count(13)->create();

        $this->get(route('books.index', ['per_page' => 12]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/index')
                ->has('books.data', 12)
                ->where('books.meta.total', 13)
                ->where('filters.per_page', 12));
    }

    public function test_catalog_filters_by_category(): void
    {
        $romance = Category::factory()->create(['slug' => 'romance']);
        Book::factory()->for($romance)->create(['title' => 'Senhora']);
        Book::factory()->create(['title' => 'Outro']);

        $this->get(route('books.index', ['category' => 'romance']))
            ->assertInertia(fn (Assert $page) => $page
                ->has('books.data', 1)
                ->where('books.data.0.title', 'Senhora')
                ->where('filters.category', 'romance'));
    }

    public function test_catalog_rejects_unbounded_per_page(): void
    {
        $this->get(route('books.index', ['per_page' => 1000]))->assertSessionHasErrors('per_page');
    }

    public function test_book_page_shows_details_and_related_books(): void
    {
        $book = Book::factory()->create();
        Book::factory()->for($book->owner, 'owner')->for($book->author)->create();

        $this->get(route('books.show', $book))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('books/show')
                ->where('book.id', $book->id)
                ->where('book.can.update', false)
                ->has('moreFromAuthor', 1)
                ->has('sameCategory'));
    }

    public function test_owner_sees_edit_permission_on_book_page(): void
    {
        $book = Book::factory()->create();

        $this->actingAs($book->owner)
            ->get(route('books.show', $book))
            ->assertInertia(fn (Assert $page) => $page->where('book.can.update', true));
    }

    public function test_authors_are_public(): void
    {
        $author = Author::factory()->create(['name' => 'Conceição Evaristo']);
        Book::factory()->for($author->owner, 'owner')->for($author)->create();

        $this->get(route('authors.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page->component('authors/index')->has('authors.data', 1));

        $this->get(route('authors.show', $author))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('authors/show')
                ->where('author.name', 'Conceição Evaristo')
                ->has('books', 1));
    }

    public function test_surprise_redirects_to_a_book_or_back_to_catalog(): void
    {
        $this->get(route('books.surprise'))->assertRedirect(route('books.index'));

        $book = Book::factory()->create();
        $this->get(route('books.surprise'))->assertRedirect(route('books.show', $book));
    }

    public function test_unknown_numeric_book_returns_404(): void
    {
        $this->get('/books/999')->assertNotFound();
    }

    public function test_dashboard_requires_login(): void
    {
        $this->get(route('dashboard'))->assertRedirect(route('login'));
        $this->actingAs(User::factory()->create())->get(route('dashboard'))->assertOk();
    }
}
