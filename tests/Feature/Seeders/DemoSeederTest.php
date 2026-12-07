<?php

namespace Tests\Feature\Seeders;

use App\Models\Author;
use App\Models\Book;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Database\Seeders\DemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoSeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_seeder_creates_browsable_catalog(): void
    {
        $this->seed(DatabaseSeeder::class);

        $demo = User::query()->where('email', DemoSeeder::EMAIL)->firstOrFail();

        $this->assertTrue($demo->hasVerifiedEmail());
        $this->assertSame(40, Book::query()->count());
        $this->assertSame(15, Author::query()->count());
        $this->assertGreaterThan(1, User::query()->has('books')->count());

        $this->post(route('login.store'), ['email' => DemoSeeder::EMAIL, 'password' => DemoSeeder::PASSWORD])
            ->assertRedirect(route('dashboard', absolute: false));
    }

    public function test_demo_books_belong_to_the_same_owner_as_their_author(): void
    {
        $this->seed(DatabaseSeeder::class);

        $mismatched = Book::query()
            ->join('authors', 'authors.id', '=', 'books.author_id')
            ->whereColumn('authors.user_id', '!=', 'books.user_id')
            ->count();

        $this->assertSame(0, $mismatched);
    }

    public function test_seeding_twice_does_not_duplicate(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(40, Book::query()->count());
    }

    public function test_demo_data_is_not_seeded_in_production(): void
    {
        $this->app->detectEnvironment(fn () => 'production');

        $this->seed(DatabaseSeeder::class);

        $this->assertSame(0, Book::query()->count());
        $this->assertNull(User::query()->where('email', DemoSeeder::EMAIL)->first());
    }
}
