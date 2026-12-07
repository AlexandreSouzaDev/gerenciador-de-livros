<?php

namespace App\Http\Resources;

use App\Models\Book;
use App\Services\Files\FileStore;
use App\Support\Isbn;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Contrato entre o Laravel e o React: só estes campos saem do servidor.
 * Espelhado em resources/js/types/models.ts.
 *
 * @mixin Book
 */
class BookResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $files = app(FileStore::class);
        $user = $request->user();

        return [
            'id' => $this->id,
            'title' => $this->title,
            'author' => $this->whenLoaded('author', fn () => [
                'id' => $this->author->id,
                'name' => $this->author->name,
            ]),
            'category' => $this->whenLoaded('category', fn () => (new CategoryResource($this->category))->resolve($request)),
            'publisher' => $this->publisher,
            'publication_year' => $this->publication_year,
            'pages' => $this->pages,
            'isbn' => $this->isbn,
            'isbn_formatted' => Isbn::format($this->isbn),
            'synopsis' => $this->synopsis,
            'cover_url' => $files->coverUrl($this->cover_path),
            'has_pdf' => $this->pdf_path !== null,
            'download_url' => $this->pdf_path !== null ? route('books.download', $this->resource) : null,
            'google_volume_id' => $this->google_volume_id,
            'created_at' => $this->created_at?->toIso8601String(),
            'can' => [
                'update' => $user?->can('update', $this->resource) ?? false,
                'delete' => $user?->can('delete', $this->resource) ?? false,
            ],
        ];
    }
}
