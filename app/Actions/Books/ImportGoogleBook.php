<?php

namespace App\Actions\Books;

use App\Data\ExternalBook;
use App\Models\Book;
use App\Models\User;
use App\Services\Catalog\CategoryMatcher;
use App\Services\Files\FileStore;
use App\Services\GoogleBooks\GoogleBooksClient;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Traz um volume do Google Books para o acervo de quem importou. O autor é
 * reaproveitado pelo nome (na conta do usuário) ou criado; a categoria vem
 * do CategoryMatcher. O usuário revisa tudo no formulário de edição depois.
 */
class ImportGoogleBook
{
    public function __construct(
        private readonly GoogleBooksClient $client,
        private readonly CategoryMatcher $matcher,
    ) {}

    public function handle(User $user, string $volumeId): Book
    {
        $external = $this->client->find($volumeId);

        if ($external === null) {
            throw ValidationException::withMessages(['volume' => 'Não encontramos este livro no Google Books.']);
        }

        if ($external->isbn === null) {
            throw ValidationException::withMessages(['volume' => 'Este volume não tem ISBN e não pode ser importado.']);
        }

        if (Book::query()->where('isbn', $external->isbn)->exists()) {
            throw ValidationException::withMessages(['volume' => 'Este livro já está no acervo.']);
        }

        return DB::transaction(fn (): Book => $this->create($user, $external));
    }

    private function create(User $user, ExternalBook $external): Book
    {
        $author = $user->authors()->firstOrCreate([
            'name' => mb_substr($external->authors[0] ?? 'Autor desconhecido', 0, 255),
        ]);

        $currentYear = (int) date('Y');

        $book = $user->books()->make([
            'author_id' => $author->id,
            'category_id' => $this->matcher->match($external->categories)->id,
            'title' => mb_substr($external->title, 0, 255),
            'publisher' => mb_substr($external->publisher ?? 'Editora não informada', 0, 255),
            'publication_year' => min(max($external->publishedYear ?? $currentYear, 1450), $currentYear),
            'pages' => $external->pageCount ?? 1,
            'isbn' => $external->isbn,
            'synopsis' => $external->description === null ? null : mb_substr($external->description, 0, 5000),
            'google_volume_id' => $external->volumeId,
        ]);
        $book->cover_path = $external->thumbnailUrl === null
            ? null
            : FileStore::EXTERNAL_PREFIX.mb_substr($external->thumbnailUrl, 0, 480);
        $book->save();

        return $book;
    }
}
