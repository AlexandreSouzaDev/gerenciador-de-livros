<?php

namespace App\Http\Controllers;

use App\Data\ExternalBook;
use App\Exceptions\ExternalServiceUnavailable;
use App\Http\Requests\Books\SearchRequest;
use App\Http\Resources\BookResource;
use App\Http\Resources\Paginated;
use App\Models\Book;
use App\Rules\ValidIsbn;
use App\Services\Catalog\CategoryMatcher;
use App\Services\Files\FileStore;
use App\Services\GoogleBooks\GoogleBooksClient;
use App\Support\Isbn;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookSearchController extends Controller
{
    /**
     * GET /books/search?query= — acervo na hora, Google Books como prop
     * adiada (a página aparece rápido e os resultados externos chegam depois).
     */
    public function index(SearchRequest $request, GoogleBooksClient $google): Response
    {
        $term = $request->term();

        $local = Book::query()
            ->with(['author', 'category'])
            ->search($term)
            ->latest()
            ->paginate(24)
            ->withQueryString();

        return Inertia::render('books/search', [
            'query' => $term,
            'local' => Paginated::from($local, BookResource::class),
            'google' => Inertia::defer(fn (): array => $this->googleResults($google, $term)),
        ]);
    }

    /**
     * GET /books/suggestions?q= — JSON para a paleta de comando (só acervo).
     */
    public function suggestions(Request $request, FileStore $files): JsonResponse
    {
        $validated = $request->validate(['q' => ['nullable', 'string', 'max:120']]);
        $term = trim((string) ($validated['q'] ?? ''));

        if (mb_strlen($term) < 2) {
            return response()->json(['data' => []]);
        }

        $books = Book::query()
            ->with('author:id,name')
            ->search($term)
            ->orderBy('title')
            ->limit(8)
            ->get(['id', 'title', 'author_id', 'cover_path']);

        return response()->json([
            'data' => $books->map(fn (Book $book): array => [
                'id' => $book->id,
                'title' => $book->title,
                'author' => $book->author->name,
                'cover_url' => $files->coverUrl($book->cover_path),
                'url' => route('books.show', $book),
            ])->values(),
        ]);
    }

    public function surprise(): RedirectResponse
    {
        $id = Book::query()->inRandomOrder()->value('id');

        if ($id === null) {
            Inertia::flash('toast', ['type' => 'info', 'message' => 'O acervo ainda está vazio.']);

            return to_route('books.index');
        }

        return to_route('books.show', $id);
    }

    /**
     * GET /books/lookup?isbn= — pré-preenche o formulário pelo ISBN.
     */
    public function lookup(Request $request, GoogleBooksClient $google, CategoryMatcher $matcher): JsonResponse
    {
        $validated = $request->validate(['isbn' => ['required', 'string', 'max:20', new ValidIsbn]]);
        $isbn = (string) Isbn::normalize($validated['isbn']);

        $existing = Book::query()->where('isbn', $isbn)->value('id');
        if ($existing !== null) {
            return response()->json([
                'message' => 'Este ISBN já está no acervo.',
                'book_url' => route('books.show', $existing),
            ], 409);
        }

        try {
            $book = $google->findByIsbn($isbn);
        } catch (ExternalServiceUnavailable $e) {
            return response()->json(['message' => $e->getMessage()], 503);
        }

        if ($book === null) {
            return response()->json(['message' => 'Nenhum livro encontrado no Google Books para este ISBN.'], 404);
        }

        $category = $matcher->match($book->categories);

        return response()->json(['data' => $book->toArray() + [
            'category_id' => $category->id,
            'category_slug' => $category->slug,
        ]]);
    }

    /**
     * @return array{items: list<array<string, mixed>>, unavailable: bool}
     */
    private function googleResults(GoogleBooksClient $google, string $term): array
    {
        try {
            $items = $google->search($term)
                ->map(fn (ExternalBook $book): array => $book->toArray())
                ->values()
                ->all();

            return ['items' => $items, 'unavailable' => false];
        } catch (ExternalServiceUnavailable) {
            return ['items' => [], 'unavailable' => true];
        }
    }
}
