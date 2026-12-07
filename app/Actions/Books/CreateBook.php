<?php

namespace App\Actions\Books;

use App\Models\Book;
use App\Models\User;
use App\Services\Files\FileStore;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Throwable;

class CreateBook
{
    public function __construct(private readonly FileStore $files) {}

    /**
     * @param  array<string, mixed>  $data  campos já validados do livro
     */
    public function handle(
        User $user,
        array $data,
        ?UploadedFile $cover = null,
        ?UploadedFile $pdf = null,
        ?string $externalCoverUrl = null,
    ): Book {
        $coverPath = match (true) {
            $cover !== null => $this->files->storeCover($cover),
            $externalCoverUrl !== null => FileStore::EXTERNAL_PREFIX.$externalCoverUrl,
            default => null,
        };
        $pdfPath = $pdf !== null ? $this->files->storePdf($pdf) : null;

        try {
            return DB::transaction(function () use ($user, $data, $coverPath, $pdfPath): Book {
                $book = $user->books()->make($data);
                $book->cover_path = $coverPath;
                $book->pdf_path = $pdfPath;
                $book->save();

                return $book;
            });
        } catch (Throwable $e) {
            // Nada de arquivo órfão se o insert falhar.
            $this->files->delete($coverPath, FileStore::COVERS);
            $this->files->delete($pdfPath, FileStore::BOOKS);

            throw $e;
        }
    }
}
