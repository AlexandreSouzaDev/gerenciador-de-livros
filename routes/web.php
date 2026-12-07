<?php

use App\Http\Controllers\AuthorController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\BookDownloadController;
use App\Http\Controllers\BookSearchController;
use App\Http\Controllers\CepController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ExternalBookController;
use App\Http\Controllers\HomeController;
use Illuminate\Support\Facades\Route;

/*
| A ordem importa: rotas fixas de /books vêm antes de /books/{volumeId},
| que aceita ids alfanuméricos do Google Books.
*/

$googleVolumeId = '[A-Za-z0-9_-]{8,20}';

Route::get('/', HomeController::class)->name('home');

/*
|--------------------------------------------------------------------------
| Busca e atalhos (públicos)
|--------------------------------------------------------------------------
*/
Route::controller(BookSearchController::class)->group(function () {
    Route::get('books/search', 'index')->name('books.search');
    Route::get('books/suggestions', 'suggestions')->middleware('throttle:suggestions')->name('books.suggestions');
    Route::get('books/surprise', 'surprise')->name('books.surprise');
});

/*
|--------------------------------------------------------------------------
| Painel da editora (login + e-mail verificado)
|--------------------------------------------------------------------------
*/
Route::middleware(['auth', 'verified'])->group(function () use ($googleVolumeId) {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('books', BookController::class)
        ->only(['create', 'store', 'edit', 'update', 'destroy'])
        ->where(['book' => '[0-9]+']);

    Route::resource('authors', AuthorController::class)
        ->only(['create', 'store', 'edit', 'update', 'destroy'])
        ->where(['author' => '[0-9]+']);

    Route::middleware('throttle:google')->group(function () use ($googleVolumeId) {
        Route::get('books/lookup', [BookSearchController::class, 'lookup'])->name('books.lookup');
        Route::post('books/import/{volumeId}', [ExternalBookController::class, 'import'])
            ->where('volumeId', $googleVolumeId)
            ->name('books.importFromGoogle');
    });
});

/*
|--------------------------------------------------------------------------
| Catálogo público (endpoints mantidos da versão original)
|--------------------------------------------------------------------------
*/
Route::get('books', [BookController::class, 'index'])->name('books.index');
Route::get('books/{book}', [BookController::class, 'show'])->whereNumber('book')->name('books.show');
Route::get('books/{book}/download', BookDownloadController::class)
    ->whereNumber('book')
    ->middleware('throttle:downloads')
    ->name('books.download');
Route::get('books/{volumeId}', [ExternalBookController::class, 'show'])
    ->where('volumeId', $googleVolumeId)
    ->name('books.external');

Route::get('authors', [AuthorController::class, 'index'])->name('authors.index');
Route::get('authors/{author}', [AuthorController::class, 'show'])->whereNumber('author')->name('authors.show');

Route::get('cep/{cep}', [CepController::class, 'show'])
    ->where('cep', '[0-9]{5}-?[0-9]{3}')
    ->middleware('throttle:cep')
    ->name('cep.show');

require __DIR__.'/settings.php';
