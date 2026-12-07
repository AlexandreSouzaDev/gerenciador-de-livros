<?php

namespace App\Actions\Authors;

use App\Models\Author;
use App\Models\User;
use App\Services\Files\FileStore;
use Illuminate\Http\UploadedFile;
use Throwable;

class CreateAuthor
{
    public function __construct(private readonly FileStore $files) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function handle(User $user, array $data, ?UploadedFile $photo = null): Author
    {
        $photoPath = $photo !== null ? $this->files->storeCover($photo, 'authors') : null;

        try {
            $author = $user->authors()->make($data);
            $author->photo_path = $photoPath;
            $author->save();

            return $author;
        } catch (Throwable $e) {
            $this->files->delete($photoPath, FileStore::COVERS);

            throw $e;
        }
    }
}
