<?php

namespace App\Http\Controllers;

use App\Http\Resources\AuthorResource;
use App\Http\Resources\BookResource;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        return Inertia::render('dashboard', [
            'stats' => [
                'books' => $user->books()->count(),
                'authors' => $user->authors()->count(),
                'pdfs' => $user->books()->whereNotNull('pdf_path')->count(),
            ],
            'books' => BookResource::collection(
                $user->books()->with(['author', 'category'])->latest()->limit(12)->get(),
            )->resolve(),
            'authors' => AuthorResource::collection(
                $user->authors()->withCount('books')->orderBy('name')->limit(50)->get(),
            )->resolve(),
        ]);
    }
}
