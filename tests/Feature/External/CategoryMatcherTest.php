<?php

namespace Tests\Feature\External;

use App\Services\Catalog\CategoryMatcher;
use Database\Seeders\CategorySeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryMatcherTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        $this->seed(CategorySeeder::class);
    }

    public function test_matcher_maps_known_categories(): void
    {
        $matcher = app(CategoryMatcher::class);

        $this->assertSame('computacao-e-tecnologia', $matcher->match(['Computers'])->slug);
        $this->assertSame('infantojuvenil', $matcher->match(['Juvenile Fiction / General'])->slug);
        $this->assertSame('ficcao-cientifica', $matcher->match(['Fiction / Science Fiction'])->slug);
    }

    public function test_matcher_falls_back_to_outros(): void
    {
        $matcher = app(CategoryMatcher::class);

        $this->assertSame('outros', $matcher->match([])->slug);
        $this->assertSame('outros', $matcher->match(['Bibles'])->slug);
    }

    public function test_matcher_uses_whole_words(): void
    {
        $this->assertSame('outros', app(CategoryMatcher::class)->match(['Partying'])->slug);
    }
}
