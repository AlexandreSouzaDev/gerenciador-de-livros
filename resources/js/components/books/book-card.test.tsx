import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { show as showAuthor } from '@/routes/authors';
import { show as showBook } from '@/routes/books';
import { inertiaMock } from '@/test/inertia';
import type { Book } from '@/types';
import { BookCard } from './book-card';

vi.mock('@inertiajs/react', () => inertiaMock());

const book = {
    id: 3,
    title: 'Quarto de Despejo',
    author: { id: 9, name: 'Carolina Maria de Jesus' },
    cover_url: null,
    publication_year: 1960,
} as Book;

describe('BookCard', () => {
    it('links to the book and its author', () => {
        render(<BookCard book={book} />);

        expect(
            screen.getByRole('link', { name: /Quarto de Despejo/ }),
        ).toHaveAttribute('href', showBook.url(3));
        expect(
            screen.getByRole('link', { name: 'Carolina Maria de Jesus' }),
        ).toHaveAttribute('href', showAuthor.url(9));
    });

    it('saves and removes the book from the shelf', async () => {
        render(<BookCard book={book} />);
        const button = screen.getByRole('button', {
            name: 'Salvar Quarto de Despejo na estante',
        });

        expect(button).toHaveAttribute('aria-pressed', 'false');
        await userEvent.click(button);
        expect(button).toHaveAttribute('aria-pressed', 'true');
        expect(localStorage.getItem('gl:estante:v1')).toContain(
            'Quarto de Despejo',
        );
    });
});
