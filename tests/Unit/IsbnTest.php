<?php

namespace Tests\Unit;

use App\Rules\ValidIsbn;
use App\Support\Isbn;
use PHPUnit\Framework\TestCase;

class IsbnTest extends TestCase
{
    public function test_normalizes_isbn13_with_hyphens(): void
    {
        $this->assertSame('9780306406157', Isbn::normalize('978-0-306-40615-7'));
    }

    public function test_converts_isbn10_to_isbn13(): void
    {
        $this->assertSame('9780306406157', Isbn::normalize('0-306-40615-2'));
    }

    public function test_accepts_isbn10_with_x_check_digit(): void
    {
        $this->assertSame('9780804429573', Isbn::normalize('080442957X'));
    }

    public function test_accepts_spaces_and_lowercase_x(): void
    {
        $this->assertSame('9780804429573', Isbn::normalize(' 0 8044 2957 x '));
    }

    public function test_rejects_wrong_checksum(): void
    {
        $this->assertNull(Isbn::normalize('9780306406158'));
        $this->assertNull(Isbn::normalize('0306406153'));
    }

    public function test_rejects_garbage(): void
    {
        $this->assertNull(Isbn::normalize('abc'));
        $this->assertNull(Isbn::normalize(''));
        $this->assertNull(Isbn::normalize('97803064061'));
    }

    public function test_formats_isbn13_for_display(): void
    {
        $this->assertSame('978-0306406157', Isbn::format('9780306406157'));
    }

    public function test_rule_fails_for_invalid_isbn(): void
    {
        $message = null;
        (new ValidIsbn)->validate('isbn', '9780306406158', function (string $m) use (&$message) {
            $message = $m;
        });

        $this->assertSame('O :attribute não é um ISBN válido.', $message);
    }

    public function test_rule_passes_for_valid_isbn10(): void
    {
        $message = null;
        (new ValidIsbn)->validate('isbn', '0-306-40615-2', function (string $m) use (&$message) {
            $message = $m;
        });

        $this->assertNull($message);
    }

    public function test_rule_fails_for_non_string_values(): void
    {
        $message = null;
        (new ValidIsbn)->validate('isbn', ['9780306406157'], function (string $m) use (&$message) {
            $message = $m;
        });

        $this->assertNotNull($message);
    }
}
