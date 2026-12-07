<?php

namespace Tests\Feature\Catalog;

use App\Models\Book;
use App\Services\Files\FileStore;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class DownloadAndCepTest extends TestCase
{
    use RefreshDatabase;

    public function test_download_streams_pdf_for_anyone(): void
    {
        Storage::fake(FileStore::BOOKS);
        $book = Book::factory()->create(['title' => 'Iracema']);
        $book->pdf_path = app(FileStore::class)->storePdf(UploadedFile::fake()->create('x.pdf', 10, 'application/pdf'));
        $book->save();

        $this->get(route('books.download', $book))
            ->assertOk()
            ->assertDownload('iracema.pdf');
    }

    public function test_download_returns_404_without_pdf_or_missing_file(): void
    {
        Storage::fake(FileStore::BOOKS);
        $book = Book::factory()->create();

        $this->get(route('books.download', $book))->assertNotFound();

        $book->pdf_path = 'pdfs/sumiu.pdf';
        $book->save();
        $this->get(route('books.download', $book))->assertNotFound();
    }

    public function test_cep_endpoint_returns_json(): void
    {
        Http::fake(['brasilapi.com.br/*' => Http::response([
            'cep' => '29010000', 'state' => 'ES', 'city' => 'Vitória', 'neighborhood' => 'Centro', 'street' => 'Av. Jerônimo Monteiro',
        ])]);

        $this->getJson('/cep/29010-000')
            ->assertOk()
            ->assertJson(['city' => 'Vitória', 'state' => 'ES', 'cep' => '29010000']);
    }

    public function test_cep_endpoint_handles_not_found_and_outage(): void
    {
        Http::fake([
            'brasilapi.com.br/api/cep/v2/00000000' => Http::response([], 404),
            'brasilapi.com.br/api/cep/v2/11111111' => Http::response('', 500),
        ]);

        $this->getJson('/cep/00000000')->assertNotFound()->assertJson(['message' => 'CEP não encontrado.']);
        $this->getJson('/cep/11111111')->assertServiceUnavailable();
    }

    public function test_cep_endpoint_throttles(): void
    {
        Http::fake(['brasilapi.com.br/*' => Http::response([], 404)]);

        for ($i = 0; $i < 10; $i++) {
            $this->getJson('/cep/0000000'.$i);
        }

        $this->getJson('/cep/29010000')->assertTooManyRequests();
    }
}
