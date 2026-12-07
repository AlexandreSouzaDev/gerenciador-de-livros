<?php

namespace App\Http\Requests\Authors;

use App\Models\Author;

class UpdateAuthorRequest extends StoreAuthorRequest
{
    public function authorize(): bool
    {
        $author = $this->route('author');

        return $author instanceof Author && ($this->user()?->can('update', $author) ?? false);
    }
}
