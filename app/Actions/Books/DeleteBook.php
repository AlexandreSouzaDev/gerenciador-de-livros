<?php

namespace App\Actions\Books;

use App\Models\Book;
use App\Services\Files\FileStore;

class DeleteBook
{
    public function __construct(private readonly FileStore $files) {}

    public function handle(Book $book): void
    {
        $cover = $book->cover_path;
        $pdf = $book->pdf_path;

        $book->delete();

        $this->files->delete($cover, FileStore::COVERS);
        $this->files->delete($pdf, FileStore::BOOKS);
    }
}
