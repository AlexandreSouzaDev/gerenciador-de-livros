<?php

namespace Tests\Feature\Settings;

use App\Models\Author;
use App\Models\Book;
use App\Models\User;
use App\Services\Files\FileStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DeleteAccountContentTest extends TestCase
{
    use RefreshDatabase;

    public function test_deleting_account_removes_books_authors_and_files(): void
    {
        Storage::fake(FileStore::COVERS);
        Storage::fake(FileStore::BOOKS);
        $files = app(FileStore::class);

        $user = User::factory()->create();
        $author = Author::factory()->for($user, 'owner')->create();
        $author->photo_path = $files->storeCover(UploadedFile::fake()->image('a.jpg', 200, 200), 'authors');
        $author->save();
        $book = Book::factory()->for($user, 'owner')->for($author)->create();
        $book->cover_path = $files->storeCover(UploadedFile::fake()->image('c.jpg', 400, 600));
        $book->pdf_path = $files->storePdf(UploadedFile::fake()->create('l.pdf', 10, 'application/pdf'));
        $book->save();
        $otherBook = Book::factory()->create();

        $this->actingAs($user)
            ->delete(route('profile.destroy'), ['password' => 'password'])
            ->assertRedirect(route('home'));

        $this->assertModelMissing($user);
        $this->assertModelMissing($book);
        $this->assertModelMissing($author);
        $this->assertModelExists($otherBook);
        Storage::disk(FileStore::COVERS)->assertMissing((string) $book->cover_path);
        Storage::disk(FileStore::COVERS)->assertMissing((string) $author->photo_path);
        Storage::disk(FileStore::BOOKS)->assertMissing((string) $book->pdf_path);
    }
}
