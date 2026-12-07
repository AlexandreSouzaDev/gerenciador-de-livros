<?php

namespace App\Models;

use App\Support\Isbn;
use App\Support\Like;
use Database\Factories\BookFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property int $author_id
 * @property int $category_id
 * @property string $title
 * @property string $publisher
 * @property int $publication_year
 * @property int $pages
 * @property string $isbn
 * @property string|null $synopsis
 * @property string|null $cover_path
 * @property string|null $pdf_path
 * @property string|null $google_volume_id
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Author $author
 * @property-read Category $category
 * @property-read User $owner
 */
#[Fillable([
    'author_id',
    'category_id',
    'title',
    'publisher',
    'publication_year',
    'pages',
    'isbn',
    'synopsis',
    'google_volume_id',
])]
class Book extends Model
{
    /** @use HasFactory<BookFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<User, $this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * @return BelongsTo<Author, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(Author::class);
    }

    /**
     * @return BelongsTo<Category, $this>
     */
    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    /**
     * Busca por título, nome do autor ou ISBN (em qualquer formato).
     *
     * @param  Builder<Book>  $query
     */
    #[Scope]
    protected function search(Builder $query, string $term): void
    {
        $pattern = Like::contains($term);
        $isbn = Isbn::normalize($term);

        $query->where(function (Builder $query) use ($pattern, $isbn): void {
            $query->whereRaw("books.title LIKE ? ESCAPE '".Like::ESCAPE."'", [$pattern])
                ->orWhereHas('author', function (Builder $author) use ($pattern): void {
                    $author->whereRaw("authors.name LIKE ? ESCAPE '".Like::ESCAPE."'", [$pattern]);
                });

            if ($isbn !== null) {
                $query->orWhere('books.isbn', $isbn);
            }
        });
    }

    /**
     * Guarda sempre o ISBN-13 canônico; a validação garante que é válido.
     *
     * @return Attribute<string, string>
     */
    protected function isbn(): Attribute
    {
        return Attribute::make(
            set: fn (string $value): string => Isbn::normalize($value) ?? $value,
        );
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'publication_year' => 'integer',
            'pages' => 'integer',
        ];
    }
}
