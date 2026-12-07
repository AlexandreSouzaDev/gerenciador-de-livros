<?php

namespace Database\Factories;

use App\Models\Author;
use App\Models\Book;
use App\Models\Category;
use App\Models\User;
use App\Support\Isbn;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Book>
 */
class BookFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            // O autor sempre pertence ao mesmo dono do livro.
            'author_id' => fn (array $attributes) => Author::factory()->create([
                'user_id' => $attributes['user_id'],
            ])->id,
            'category_id' => Category::factory(),
            'title' => rtrim(fake()->sentence(fake()->numberBetween(2, 5)), '.'),
            'publisher' => fake()->company(),
            'publication_year' => fake()->numberBetween(1950, (int) date('Y')),
            'pages' => fake()->numberBetween(80, 900),
            'isbn' => self::uniqueIsbn(),
            'synopsis' => fake()->paragraphs(2, true),
        ];
    }

    /**
     * Gera um ISBN-13 válido (com dígito verificador correto) e único.
     */
    public static function uniqueIsbn(): string
    {
        do {
            $candidate = '978'.fake()->unique()->numerify('##########');
        } while (Isbn::normalize($candidate) === null);

        return $candidate;
    }
}
