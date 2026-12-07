<?php

namespace App\Http\Requests\Books;

use App\Models\Book;
use App\Rules\ValidIsbn;
use App\Support\Isbn;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class StoreBookRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Book::class) ?? false;
    }

    /**
     * O ISBN é normalizado antes da validação para que "0-306-40615-2" e
     * "9780306406157" sejam reconhecidos como o mesmo livro pela regra unique.
     */
    protected function prepareForValidation(): void
    {
        $isbn = $this->input('isbn');

        if (is_string($isbn)) {
            $this->merge(['isbn' => Isbn::normalize($isbn) ?? $isbn]);
        }
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $book = $this->route('book');

        return [
            'title' => ['required', 'string', 'max:255'],
            'author_id' => [
                'required',
                'integer',
                Rule::exists('authors', 'id')->where('user_id', $this->user()?->id),
            ],
            'category_id' => ['required', 'integer', Rule::exists('categories', 'id')],
            'publisher' => ['required', 'string', 'max:255'],
            'publication_year' => ['required', 'integer', 'between:1450,'.date('Y')],
            'pages' => ['required', 'integer', 'between:1,20000'],
            'isbn' => [
                'required',
                'string',
                new ValidIsbn,
                Rule::unique('books', 'isbn')->ignore($book instanceof Book ? $book->id : null),
            ],
            'synopsis' => ['nullable', 'string', 'max:5000'],
            'cover' => [
                'nullable',
                File::image()
                    ->types(['jpg', 'jpeg', 'png', 'webp'])
                    ->max(2048)
                    ->dimensions(Rule::dimensions()->minWidth(200)->minHeight(300)),
            ],
            'external_cover_url' => [
                'nullable',
                'string',
                'max:500',
                'regex:#^https://(books\.google\.com|[a-z0-9.-]+\.googleusercontent\.com)/#i',
            ],
            'pdf' => ['nullable', 'file', 'mimetypes:application/pdf', 'max:20480'],
            'google_volume_id' => ['nullable', 'string', 'max:32', 'regex:/^[A-Za-z0-9_-]+$/'],
            'remove_cover' => ['sometimes', 'boolean'],
            'remove_pdf' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'author_id.exists' => 'Escolha um autor cadastrado por você.',
            'isbn.unique' => 'Já existe um livro com este ISBN no acervo.',
            'cover.dimensions' => 'A capa precisa ter pelo menos 200×300 pixels.',
            'external_cover_url.regex' => 'Só aceitamos capas sugeridas pelo Google Books.',
            'pdf.max' => 'O PDF pode ter no máximo 20 MB.',
            'pdf.mimetypes' => 'Envie um arquivo PDF.',
        ];
    }

    /**
     * Campos do livro, sem arquivos nem flags de remoção.
     *
     * @return array<string, mixed>
     */
    public function bookData(): array
    {
        return $this->safe()->except(['cover', 'pdf', 'remove_cover', 'remove_pdf', 'external_cover_url']);
    }

    public function externalCoverUrl(): ?string
    {
        $url = $this->validated('external_cover_url');

        return is_string($url) && $url !== '' ? $url : null;
    }
}
