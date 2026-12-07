<?php

namespace App\Http\Controllers;

use App\Models\Book;
use App\Services\Files\FileStore;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\Response;

class BookDownloadController extends Controller
{
    public function __invoke(Book $book, FileStore $files): Response
    {
        abort_if(
            $book->pdf_path === null || ! Storage::disk(FileStore::BOOKS)->exists($book->pdf_path),
            404,
            'Este livro não tem PDF disponível.',
        );

        return $files->downloadResponse($book);
    }
}
