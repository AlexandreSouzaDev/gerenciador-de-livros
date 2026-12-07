<?php

namespace Tests\Unit;

use App\Data\Address;
use App\Data\ExternalBook;
use PHPUnit\Framework\TestCase;

class ExternalBookTest extends TestCase
{
    public function test_maps_a_complete_volume(): void
    {
        $book = ExternalBook::fromApi([
            'id' => 'zyTCAlFPjgYC',
            'volumeInfo' => [
                'title' => ' The Google Story ',
                'authors' => ['David A. Vise', '', 'Mark Malseed'],
                'publisher' => 'Random House',
                'publishedDate' => '2005-11-15',
                'pageCount' => 207,
                'industryIdentifiers' => [
                    ['type' => 'ISBN_10', 'identifier' => '0306406152'],
                    ['type' => 'ISBN_13', 'identifier' => '9780306406157'],
                ],
                'categories' => ['Business & Economics'],
                'imageLinks' => ['thumbnail' => 'http://books.google.com/x?id=1&zoom=1&edge=curl'],
            ],
        ]);

        $this->assertSame('The Google Story', $book->title);
        $this->assertSame(['David A. Vise', 'Mark Malseed'], $book->authors);
        $this->assertSame(2005, $book->publishedYear);
        $this->assertSame(207, $book->pageCount);
        $this->assertSame('9780306406157', $book->isbn);
        $this->assertSame('https://books.google.com/x?id=1&zoom=1', $book->thumbnailUrl);
        $this->assertSame('David A. Vise, Mark Malseed', $book->toArray()['author']);
        $this->assertSame('978-0306406157', $book->toArray()['isbn_formatted']);
    }

    public function test_falls_back_to_isbn10_and_safe_defaults(): void
    {
        $book = ExternalBook::fromApi([
            'id' => 'abcdefgh',
            'volumeInfo' => [
                'industryIdentifiers' => [['type' => 'ISBN_10', 'identifier' => '0-306-40615-2']],
                'pageCount' => 0,
                'publishedDate' => 'desconhecido',
            ],
        ]);

        $this->assertSame('Título desconhecido', $book->title);
        $this->assertSame('9780306406157', $book->isbn);
        $this->assertNull($book->pageCount);
        $this->assertNull($book->publishedYear);
        $this->assertNull($book->thumbnailUrl);
        $this->assertSame('Autor desconhecido', $book->toArray()['author']);
    }

    public function test_ignores_invalid_isbn_and_non_http_thumbnail(): void
    {
        $book = ExternalBook::fromApi([
            'id' => 'abcdefgh',
            'volumeInfo' => [
                'industryIdentifiers' => [['type' => 'OTHER', 'identifier' => 'UOM:39015'], ['type' => 'ISBN_13', 'identifier' => '9780306406158']],
                'imageLinks' => ['thumbnail' => 'javascript:alert(1)'],
            ],
        ]);

        $this->assertNull($book->isbn);
        $this->assertNull($book->thumbnailUrl);
    }

    public function test_description_is_reduced_to_plain_text(): void
    {
        $book = ExternalBook::fromApi([
            'id' => 'abcdefgh',
            'volumeInfo' => ['description' => '<p>Um <b>livro</b> &amp; uma história.</p><script>x()</script>'],
        ]);

        $this->assertSame('Um livro & uma história.', $book->description);
    }

    public function test_address_normalizes_cep_and_state(): void
    {
        $address = Address::fromApi(['cep' => '29010-000', 'state' => 'es', 'city' => 'Vitória', 'street' => 'Av. Jerônimo Monteiro']);

        $this->assertSame('29010000', $address->cep);
        $this->assertSame('ES', $address->state);
        $this->assertSame('', $address->neighborhood);
    }
}
