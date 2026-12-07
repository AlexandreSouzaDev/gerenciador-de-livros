<?php

namespace App\Actions\Account;

use App\Actions\Books\DeleteBook;
use App\Models\Author;
use App\Models\Book;
use App\Models\User;
use App\Services\Files\FileStore;

/**
 * Apaga livros, autores e arquivos de uma conta antes da exclusão do
 * usuário. Sem isso, o MySQL recusaria a cascata (livros prendem os
 * autores com RESTRICT) e capas/PDFs ficariam órfãos no disco.
 */
class DeleteAccountContent
{
    public function __construct(
        private readonly DeleteBook $deleteBook,
        private readonly FileStore $files,
    ) {}

    public function handle(User $user): void
    {
        $user->books()->lazyById()->each(fn (Book $book) => $this->deleteBook->handle($book));

        $user->authors()->lazyById()->each(function (Author $author): void {
            $photo = $author->photo_path;
            $author->delete();
            $this->files->delete($photo, FileStore::COVERS);
        });
    }
}
