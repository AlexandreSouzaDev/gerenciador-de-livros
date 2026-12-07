<?php

namespace App\Http\Requests\Authors;

use App\Models\Author;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\File;

class StoreAuthorRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Author::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $cep = $this->input('cep');
        $state = $this->input('state');

        $this->merge([
            'cep' => is_string($cep) && $cep !== '' ? preg_replace('/\D/', '', $cep) : null,
            'state' => is_string($state) && $state !== '' ? mb_strtoupper(trim($state)) : null,
        ]);
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'bio' => ['nullable', 'string', 'max:2000'],
            'cep' => ['nullable', 'string', 'regex:/^\d{8}$/'],
            'street' => ['nullable', 'string', 'max:255'],
            'city' => ['nullable', 'string', 'max:255'],
            'state' => ['nullable', 'string', 'size:2', 'alpha'],
            'photo' => [
                'nullable',
                File::image()
                    ->types(['jpg', 'jpeg', 'png', 'webp'])
                    ->max(2048)
                    ->dimensions(Rule::dimensions()->minWidth(96)->minHeight(96)),
            ],
            'remove_photo' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'cep.regex' => 'Informe um CEP com 8 dígitos.',
            'photo.dimensions' => 'A foto precisa ter pelo menos 96×96 pixels.',
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function authorData(): array
    {
        return $this->safe()->except(['photo', 'remove_photo']);
    }
}
