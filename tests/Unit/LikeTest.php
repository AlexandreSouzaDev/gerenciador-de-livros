<?php

namespace Tests\Unit;

use App\Support\Like;
use PHPUnit\Framework\TestCase;

class LikeTest extends TestCase
{
    public function test_wraps_term_in_wildcards(): void
    {
        $this->assertSame('%casmurro%', Like::contains('casmurro'));
    }

    public function test_escapes_wildcards_and_escape_char(): void
    {
        $this->assertSame('%100!%%', Like::contains('100%'));
        $this->assertSame('%a!_b%', Like::contains('a_b'));
        $this->assertSame('%uau!!%', Like::contains('uau!'));
    }

    public function test_trims_whitespace(): void
    {
        $this->assertSame('%dom casmurro%', Like::contains('  dom casmurro '));
    }

    public function test_exposes_escape_character_for_sql(): void
    {
        $this->assertSame('!', Like::ESCAPE);
    }
}
