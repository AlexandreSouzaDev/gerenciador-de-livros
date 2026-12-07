<?php

namespace App\Services\Catalog;

use App\Models\Category;

/**
 * Traduz as categorias (em inglês) de um volume do Google Books para uma
 * categoria do acervo, usando o mapa ordenado de config/catalog.php.
 */
class CategoryMatcher
{
    /**
     * @param  list<string>  $googleCategories
     */
    public function match(array $googleCategories): Category
    {
        $haystack = mb_strtolower(implode(' | ', $googleCategories));

        /** @var list<array{0: string, 1: string}> $map */
        $map = config('catalog.google_map');

        foreach ($map as [$keyword, $slug]) {
            if (preg_match('/\b'.preg_quote($keyword, '/').'\b/u', $haystack) === 1) {
                $category = Category::query()->where('slug', $slug)->first();

                if ($category !== null) {
                    return $category;
                }
            }
        }

        return Category::fallback();
    }
}
