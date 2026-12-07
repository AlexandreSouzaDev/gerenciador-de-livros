<?php

namespace Tests\Feature\Files;

use App\Models\Book;
use App\Services\Files\FileStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FileStoreTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        Storage::fake(FileStore::COVERS);
        Storage::fake(FileStore::BOOKS);
    }

    public function test_store_cover_uses_random_name_on_covers_disk(): void
    {
        $path = app(FileStore::class)->storeCover(UploadedFile::fake()->image('minha capa.jpg', 400, 600));

        $this->assertStringStartsWith('books/', $path);
        $this->assertStringNotContainsString('minha', $path);
        Storage::disk(FileStore::COVERS)->assertExists($path);
    }

    public function test_author_photos_go_to_their_own_folder(): void
    {
        $path = app(FileStore::class)->storeCover(UploadedFile::fake()->image('foto.png', 200, 200), 'authors');

        $this->assertStringStartsWith('authors/', $path);
    }

    public function test_pdf_is_stored_privately(): void
    {
        $path = app(FileStore::class)->storePdf(UploadedFile::fake()->create('livro.pdf', 100, 'application/pdf'));

        Storage::disk(FileStore::BOOKS)->assertExists($path);
        $this->assertSame('private', Storage::disk(FileStore::BOOKS)->getVisibility($path));
        Storage::disk(FileStore::COVERS)->assertMissing($path);
    }

    public function test_cover_url_handles_external_and_missing_paths(): void
    {
        $files = app(FileStore::class);

        $this->assertNull($files->coverUrl(null));
        $this->assertSame('https://books.google.com/capa.jpg', $files->coverUrl('external:https://books.google.com/capa.jpg'));
        $this->assertStringEndsWith('/books/abc.jpg', (string) $files->coverUrl('books/abc.jpg'));
    }

    public function test_delete_ignores_external_and_null_paths(): void
    {
        $files = app(FileStore::class);
        $path = $files->storeCover(UploadedFile::fake()->image('a.jpg', 300, 450));

        $files->delete(null, FileStore::COVERS);
        $files->delete('external:https://example.com/a.jpg', FileStore::COVERS);
        Storage::disk(FileStore::COVERS)->assertExists($path);

        $files->delete($path, FileStore::COVERS);
        Storage::disk(FileStore::COVERS)->assertMissing($path);
    }

    public function test_download_response_uses_title_as_file_name(): void
    {
        $files = app(FileStore::class);
        $book = Book::factory()->create(['title' => 'Dom Casmurro']);
        $book->pdf_path = $files->storePdf(UploadedFile::fake()->create('x.pdf', 10, 'application/pdf'));

        $response = $files->downloadResponse($book);

        $this->assertStringContainsString('dom-casmurro.pdf', (string) $response->headers->get('content-disposition'));
    }
}
