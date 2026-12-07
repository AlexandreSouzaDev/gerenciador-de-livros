<?php

namespace App\Http\Controllers;

use App\Actions\Authors\CreateAuthor;
use App\Actions\Authors\DeleteAuthor;
use App\Actions\Authors\UpdateAuthor;
use App\Http\Requests\Authors\StoreAuthorRequest;
use App\Http\Requests\Authors\UpdateAuthorRequest;
use App\Http\Resources\AuthorResource;
use App\Http\Resources\BookResource;
use App\Http\Resources\Paginated;
use App\Models\Author;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class AuthorController extends Controller
{
    public function index(): Response
    {
        $authors = Author::query()
            ->withCount('books')
            ->orderBy('name')
            ->paginate(24);

        return Inertia::render('authors/index', [
            'authors' => Paginated::from($authors, AuthorResource::class),
        ]);
    }

    public function show(Author $author): Response
    {
        $author->loadCount('books');

        return Inertia::render('authors/show', [
            'author' => (new AuthorResource($author))->resolve(),
            'books' => BookResource::collection(
                $author->books()->with(['author', 'category'])->latest()->limit(48)->get(),
            )->resolve(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Author::class);

        return Inertia::render('authors/form', ['author' => null]);
    }

    public function store(StoreAuthorRequest $request, CreateAuthor $createAuthor): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $author = $createAuthor->handle($user, $request->authorData(), $request->file('photo'));

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Autor cadastrado.']);

        return to_route('authors.show', $author);
    }

    public function edit(Request $request, Author $author): Response
    {
        Gate::authorize('update', $author);

        return Inertia::render('authors/form', [
            'author' => (new AuthorResource($author))->resolve($request),
        ]);
    }

    public function update(UpdateAuthorRequest $request, Author $author, UpdateAuthor $updateAuthor): RedirectResponse
    {
        $updateAuthor->handle(
            $author,
            $request->authorData(),
            $request->file('photo'),
            $request->boolean('remove_photo'),
        );

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Autor atualizado.']);

        return to_route('authors.show', $author);
    }

    public function destroy(Author $author, DeleteAuthor $deleteAuthor): RedirectResponse
    {
        Gate::authorize('delete', $author);

        $deleteAuthor->handle($author);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Autor excluído.']);

        return to_route('dashboard');
    }
}
