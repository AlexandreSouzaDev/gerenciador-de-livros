<?php

namespace Tests\Feature\Security;

use App\Models\Author;
use App\Models\Book;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Tests\TestCase;

class PolicyTest extends TestCase
{
    use RefreshDatabase;

    public function test_everyone_can_view_books_and_authors(): void
    {
        $book = Book::factory()->create();

        $this->assertTrue(Gate::forUser(null)->allows('view', $book));
        $this->assertTrue(Gate::forUser(null)->allows('viewAny', Book::class));
        $this->assertTrue(Gate::forUser(null)->allows('view', $book->author));
    }

    public function test_guest_and_unverified_cannot_create(): void
    {
        $unverified = User::factory()->unverified()->create();

        $this->assertFalse(Gate::forUser(null)->allows('create', Book::class));
        $this->assertFalse(Gate::forUser($unverified)->allows('create', Book::class));
        $this->assertFalse(Gate::forUser($unverified)->allows('create', Author::class));
        $this->assertTrue(Gate::forUser(User::factory()->create())->allows('create', Book::class));
    }

    public function test_only_owner_can_update_and_delete(): void
    {
        $book = Book::factory()->create();
        $owner = $book->owner;
        $stranger = User::factory()->create();

        foreach (['update', 'delete'] as $ability) {
            $this->assertTrue(Gate::forUser($owner)->allows($ability, $book));
            $this->assertFalse(Gate::forUser($stranger)->allows($ability, $book));
            $this->assertTrue(Gate::forUser($owner)->allows($ability, $book->author));
            $this->assertFalse(Gate::forUser($stranger)->allows($ability, $book->author));
        }
    }
}
