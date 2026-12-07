<?php

namespace App\Http\Controllers;

use App\Actions\Books\CreateBook;
use App\Actions\Books\DeleteBook;
use App\Actions\Books\UpdateBook;
use App\Http\Requests\Books\CatalogRequest;
use App\Http\Requests\Books\StoreBookRequest;
use App\Http\Requests\Books\UpdateBookRequest;
use App\Http\Resources\BookResource;
use App\Http\Resources\CategoryResource;
use App\Http\Resources\Paginated;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BookController extends Controller
{
    /**
     * GET /books — catálogo público com filtro por categoria e ordenação.
     */
    public function index(CatalogRequest $request): Response
    {
        $filters = $request->filters();

        $books = Book::query()
            ->with(['author', 'category'])
            ->when($filters['category'], function (Builder $query, string $slug): void {
                $query->whereHas('category', fn (Builder $category) => $category->where('slug', $slug));
            })
            ->tap(function (Builder $query) use ($filters): void {
                match ($filters['sort']) {
                    'title' => $query->orderBy('title'),
                    'year' => $query->orderByDesc('publication_year')->orderBy('title'),
                    default => $query->latest()->orderByDesc('id'),
                };
            })
            ->paginate($filters['per_page'])
            ->withQueryString();

        return Inertia::render('books/index', [
            'books' => Paginated::from($books, BookResource::class),
            'categories' => CategoryResource::collection(
                Category::query()->withCount('books')->orderBy('name')->get(),
            )->resolve(),
            'groups' => config('catalog.groups'),
            'filters' => $filters,
        ]);
    }

    public function show(Book $book): Response
    {
        $book->load(['author', 'category']);

        $related = fn (string $column, int $value) => BookResource::collection(
            Book::query()
                ->with(['author', 'category'])
                ->where($column, $value)
                ->whereKeyNot($book->id)
                ->latest()
                ->limit(6)
                ->get(),
        )->resolve();

        return Inertia::render('books/show', [
            'book' => (new BookResource($book))->resolve(),
            'moreFromAuthor' => $related('author_id', $book->author_id),
            'sameCategory' => $related('category_id', $book->category_id),
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Book::class);

        /** @var User $user */
        $user = $request->user();

        return Inertia::render('books/form', $this->formProps($user, null));
    }

    public function store(StoreBookRequest $request, CreateBook $createBook): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();
        $isFirstBook = ! $user->books()->exists();

        $book = $createBook->handle(
            $user,
            $request->bookData(),
            $request->file('cover'),
            $request->file('pdf'),
            $request->externalCoverUrl(),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $isFirstBook ? 'Seu primeiro livro está no ar! 🎉' : 'Livro publicado.',
        ]);
        Inertia::flash('celebrate', $isFirstBook);

        return to_route('books.show', $book);
    }

    public function edit(Request $request, Book $book): Response
    {
        Gate::authorize('update', $book);

        /** @var User $user */
        $user = $request->user();

        return Inertia::render('books/form', $this->formProps($user, $book));
    }

    public function update(UpdateBookRequest $request, Book $book, UpdateBook $updateBook): RedirectResponse
    {
        $updateBook->handle(
            $book,
            $request->bookData(),
            $request->file('cover'),
            $request->file('pdf'),
            $request->boolean('remove_cover'),
            $request->boolean('remove_pdf'),
            $request->externalCoverUrl(),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livro atualizado.']);

        return to_route('books.show', $book);
    }

    public function destroy(Book $book, DeleteBook $deleteBook): RedirectResponse
    {
        Gate::authorize('delete', $book);

        $deleteBook->handle($book);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livro excluído.']);

        return to_route('dashboard');
    }

    /**
     * @return array<string, mixed>
     */
    private function formProps(User $user, ?Book $book): array
    {
        return [
            'book' => $book === null ? null : (new BookResource($book->load(['author', 'category'])))->resolve(),
            'authors' => $user->authors()->orderBy('name')->get(['id', 'name'])
                ->map(fn ($author) => ['id' => $author->id, 'name' => $author->name])
                ->values(),
            'categories' => CategoryResource::collection(Category::query()->orderBy('name')->get())->resolve(),
            'groups' => config('catalog.groups'),
        ];
    }
}
