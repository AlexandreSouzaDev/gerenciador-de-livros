<?php

namespace App\Services\Files;

use App\Models\Book;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use RuntimeException;
use Symfony\Component\HttpFoundation\Response;

/**
 * Único ponto que conhece os discos de mídia.
 *
 * - Capas e fotos: disco "covers" (público), nome aleatório gerado pelo Laravel.
 * - PDFs: disco "books" (privado); o download passa sempre por uma rota com throttle.
 * - Capas importadas do Google ficam como "external:<url>" e nunca são apagadas.
 */
class FileStore
{
    public const COVERS = 'covers';

    public const BOOKS = 'books';

    public const EXTERNAL_PREFIX = 'external:';

    public function storeCover(UploadedFile $file, string $folder = 'books'): string
    {
        return $this->put(self::COVERS, $folder, $file, 'public');
    }

    public function storePdf(UploadedFile $file): string
    {
        return $this->put(self::BOOKS, 'pdfs', $file, 'private');
    }

    public function delete(?string $path, string $disk): void
    {
        if ($path === null || $path === '' || str_starts_with($path, self::EXTERNAL_PREFIX)) {
            return;
        }

        Storage::disk($disk)->delete($path);
    }

    public function coverUrl(?string $path): ?string
    {
        if ($path === null || $path === '') {
            return null;
        }

        if (str_starts_with($path, self::EXTERNAL_PREFIX)) {
            return substr($path, strlen(self::EXTERNAL_PREFIX));
        }

        return Storage::disk(self::COVERS)->url($path);
    }

    public function downloadResponse(Book $book): Response
    {
        $path = (string) $book->pdf_path;
        $disk = Storage::disk(self::BOOKS);
        $name = (Str::slug($book->title) ?: 'livro').'.pdf';

        if ($disk->providesTemporaryUrls()) {
            return redirect()->away($disk->temporaryUrl($path, now()->addMinutes(5), [
                'ResponseContentDisposition' => 'attachment; filename="'.$name.'"',
            ]));
        }

        return $disk->download($path, $name, ['Content-Type' => 'application/pdf']);
    }

    private function put(string $disk, string $folder, UploadedFile $file, string $visibility): string
    {
        $path = Storage::disk($disk)->putFile($folder, $file, ['visibility' => $visibility]);

        if (! is_string($path)) {
            throw new RuntimeException('Não foi possível salvar o arquivo.');
        }

        return $path;
    }
}
