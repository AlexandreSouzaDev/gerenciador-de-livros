<?php

namespace App\Http\Controllers;

use App\Http\Resources\BookResource;
use App\Http\Resources\CategoryResource;
use App\Models\Author;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(): Response
    {
        $featured = Book::query()
            ->with(['author', 'category'])
            ->whereNotNull('cover_path')
            ->latest()
            ->limit(8)
            ->get();

        $recent = Book::query()
            ->with(['author', 'category'])
            ->latest()
            ->orderByDesc('id')
            ->limit(12)
            ->get();

        $categories = Category::query()
            ->withCount('books')
            ->orderByDesc('books_count')
            ->orderBy('name')
            ->limit(12)
            ->get();

        return Inertia::render('home', [
            // Sem capas suficientes, os recentes viram destaque.
            'featured' => BookResource::collection($featured->count() >= 4 ? $featured : $recent->take(8))->resolve(),
            'recent' => BookResource::collection($recent)->resolve(),
            'categories' => CategoryResource::collection($categories)->resolve(),
            'stats' => [
                'books' => Book::query()->count(),
                'authors' => Author::query()->count(),
                'publishers' => User::query()->has('books')->count(),
            ],
        ]);
    }
}
