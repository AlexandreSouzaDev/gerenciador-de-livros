<?php

namespace App\Http\Requests\Books;

use App\Models\Book;

class UpdateBookRequest extends StoreBookRequest
{
    public function authorize(): bool
    {
        $book = $this->route('book');

        return $book instanceof Book && ($this->user()?->can('update', $book) ?? false);
    }
}
