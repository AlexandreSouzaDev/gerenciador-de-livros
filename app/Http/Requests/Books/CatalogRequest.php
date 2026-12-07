<?php

namespace App\Http\Requests\Books;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CatalogRequest extends FormRequest
{
    public const SORTS = ['recent', 'title', 'year'];

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'category' => ['nullable', 'string', 'max:80', Rule::exists('categories', 'slug')],
            'sort' => ['nullable', Rule::in(self::SORTS)],
            'per_page' => ['nullable', 'integer', Rule::in((array) config('catalog.per_page_options'))],
            'page' => ['nullable', 'integer', 'min:1'],
        ];
    }

    /**
     * @return array{category: string|null, sort: string, per_page: int}
     */
    public function filters(): array
    {
        $category = $this->validated('category');
        $sort = $this->validated('sort');

        return [
            'category' => is_string($category) ? $category : null,
            'sort' => is_string($sort) ? $sort : 'recent',
            'per_page' => (int) ($this->validated('per_page') ?? config('catalog.per_page_default')),
        ];
    }
}
