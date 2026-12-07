<?php

namespace Tests\Feature\Authors;

use App\Models\Author;
use App\Models\Book;
use App\Models\User;
use App\Services\Files\FileStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ManageAuthorsTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(FileStore::COVERS);
    }

    public function test_guest_cannot_create_author(): void
    {
        $this->post(route('authors.store'), ['name' => 'Machado de Assis'])->assertRedirect(route('login'));
        $this->assertDatabaseCount('authors', 0);
    }

    public function test_user_creates_author_with_photo_and_address(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->post(route('authors.store'), [
                'name' => 'Machado de Assis',
                'bio' => 'Fundador da Academia Brasileira de Letras.',
                'cep' => '29010-000',
                'street' => 'Av. Jerônimo Monteiro',
                'city' => 'Vitória',
                'state' => 'es',
                'photo' => UploadedFile::fake()->image('machado.jpg', 300, 300),
            ]);

        $author = Author::query()->firstOrFail();
        $response->assertRedirect(route('authors.show', $author));
        $this->assertSame($user->id, $author->user_id);
        $this->assertSame('29010000', $author->cep);
        $this->assertSame('ES', $author->state);
        Storage::disk(FileStore::COVERS)->assertExists((string) $author->photo_path);
    }

    public function test_invalid_cep_is_rejected(): void
    {
        $this->actingAs(User::factory()->create())
            ->post(route('authors.store'), ['name' => 'Fulano', 'cep' => '123'])
            ->assertSessionHasErrors('cep');
    }

    public function test_other_user_cannot_update_or_delete(): void
    {
        $author = Author::factory()->create();
        $stranger = User::factory()->create();

        $this->actingAs($stranger)->put(route('authors.update', $author), ['name' => 'X'])->assertForbidden();
        $this->actingAs($stranger)->delete(route('authors.destroy', $author))->assertForbidden();
    }

    public function test_update_replaces_photo(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->post(route('authors.store'), [
            'name' => 'Clarice Lispector',
            'photo' => UploadedFile::fake()->image('a.jpg', 200, 200),
        ]);
        $author = Author::query()->firstOrFail();
        $old = (string) $author->photo_path;

        $this->actingAs($user)->put(route('authors.update', $author), [
            'name' => 'Clarice Lispector',
            'photo' => UploadedFile::fake()->image('b.jpg', 200, 200),
        ])->assertSessionHasNoErrors();

        Storage::disk(FileStore::COVERS)->assertMissing($old);
        Storage::disk(FileStore::COVERS)->assertExists((string) $author->fresh()?->photo_path);
    }

    public function test_author_with_books_cannot_be_deleted(): void
    {
        $book = Book::factory()->create();
        $author = $book->author;

        $this->actingAs($book->owner)
            ->delete(route('authors.destroy', $author))
            ->assertSessionHasErrors('author');

        $this->assertModelExists($author);
        $this->assertModelExists($book);
    }

    public function test_author_without_books_is_deleted_with_photo(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->post(route('authors.store'), [
            'name' => 'Cecília Meireles',
            'photo' => UploadedFile::fake()->image('c.jpg', 200, 200),
        ]);
        $author = Author::query()->firstOrFail();

        $this->actingAs($user)->delete(route('authors.destroy', $author))->assertRedirect(route('dashboard'));

        $this->assertModelMissing($author);
        Storage::disk(FileStore::COVERS)->assertMissing((string) $author->photo_path);
    }
}
