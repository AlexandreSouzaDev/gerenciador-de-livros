<?php

namespace App\Actions\Authors;

use App\Models\Author;
use App\Services\Files\FileStore;
use Illuminate\Http\UploadedFile;
use Throwable;

class UpdateAuthor
{
    public function __construct(private readonly FileStore $files) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function handle(Author $author, array $data, ?UploadedFile $photo = null, bool $removePhoto = false): Author
    {
        $oldPhoto = $author->photo_path;
        $newPhoto = match (true) {
            $photo !== null => $this->files->storeCover($photo, 'authors'),
            $removePhoto => null,
            default => $oldPhoto,
        };

        try {
            $author->fill($data);
            $author->photo_path = $newPhoto;
            $author->save();
        } catch (Throwable $e) {
            if ($newPhoto !== $oldPhoto) {
                $this->files->delete($newPhoto, FileStore::COVERS);
            }

            throw $e;
        }

        if ($oldPhoto !== $newPhoto) {
            $this->files->delete($oldPhoto, FileStore::COVERS);
        }

        return $author;
    }
}
