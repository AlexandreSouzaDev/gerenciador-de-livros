<?php

namespace App\Actions\Authors;

use App\Models\Author;
use App\Services\Files\FileStore;
use Illuminate\Validation\ValidationException;

class DeleteAuthor
{
    public function __construct(private readonly FileStore $files) {}

    /**
     * @throws ValidationException quando o autor ainda tem livros
     */
    public function handle(Author $author): void
    {
        if ($author->books()->exists()) {
            throw ValidationException::withMessages([
                'author' => 'Este autor tem livros cadastrados. Mova ou exclua os livros antes.',
            ]);
        }

        $photo = $author->photo_path;
        $author->delete();

        $this->files->delete($photo, FileStore::COVERS);
    }
}
