<?php

namespace App\Actions\Books;

use App\Models\Book;
use App\Services\Files\FileStore;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Throwable;

class UpdateBook
{
    public function __construct(private readonly FileStore $files) {}

    /**
     * Arquivos novos são gravados antes do update; os antigos só são
     * apagados depois do commit, para nunca apontar para arquivo inexistente.
     *
     * @param  array<string, mixed>  $data
     */
    public function handle(
        Book $book,
        array $data,
        ?UploadedFile $cover = null,
        ?UploadedFile $pdf = null,
        bool $removeCover = false,
        bool $removePdf = false,
        ?string $externalCoverUrl = null,
    ): Book {
        $oldCover = $book->cover_path;
        $oldPdf = $book->pdf_path;

        $newCover = match (true) {
            $cover !== null => $this->files->storeCover($cover),
            $externalCoverUrl !== null => FileStore::EXTERNAL_PREFIX.$externalCoverUrl,
            $removeCover => null,
            default => $oldCover,
        };
        $newPdf = match (true) {
            $pdf !== null => $this->files->storePdf($pdf),
            $removePdf => null,
            default => $oldPdf,
        };

        try {
            DB::transaction(function () use ($book, $data, $newCover, $newPdf): void {
                $book->fill($data);
                $book->cover_path = $newCover;
                $book->pdf_path = $newPdf;
                $book->save();
            });
        } catch (Throwable $e) {
            if ($newCover !== $oldCover) {
                $this->files->delete($newCover, FileStore::COVERS);
            }
            if ($newPdf !== $oldPdf) {
                $this->files->delete($newPdf, FileStore::BOOKS);
            }

            throw $e;
        }

        if ($oldCover !== $newCover) {
            $this->files->delete($oldCover, FileStore::COVERS);
        }
        if ($oldPdf !== $newPdf) {
            $this->files->delete($oldPdf, FileStore::BOOKS);
        }

        return $book;
    }
}
