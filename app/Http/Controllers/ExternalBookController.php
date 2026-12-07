<?php

namespace App\Http\Controllers;

use App\Actions\Books\ImportGoogleBook;
use App\Exceptions\ExternalServiceUnavailable;
use App\Models\Book;
use App\Models\User;
use App\Services\GoogleBooks\GoogleBooksClient;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ExternalBookController extends Controller
{
    /**
     * GET /books/{volumeId} — mantém o comportamento antigo de /books/{id}:
     * quando o id não é de um livro local, mostra o volume do Google Books.
     */
    public function show(string $volumeId, GoogleBooksClient $google): Response
    {
        try {
            $book = $google->find($volumeId);
        } catch (ExternalServiceUnavailable $e) {
            abort(503, $e->getMessage());
        }

        abort_if($book === null, 404);

        $localBookId = Book::query()
            ->where('google_volume_id', $book->volumeId)
            ->when($book->isbn !== null, fn ($query) => $query->orWhere('isbn', $book->isbn))
            ->value('id');

        return Inertia::render('books/external', [
            'book' => $book->toArray(),
            'localBookId' => $localBookId,
        ]);
    }

    public function import(Request $request, string $volumeId, ImportGoogleBook $import): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        try {
            $book = $import->handle($user, $volumeId);
        } catch (ExternalServiceUnavailable $e) {
            Inertia::flash('toast', ['type' => 'error', 'message' => $e->getMessage()]);

            return back();
        }

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Livro importado! Revise os dados antes de seguir.']);

        return to_route('books.edit', $book);
    }
}
