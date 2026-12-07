import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { IsbnLookupResult } from '@/types';
import { IsbnLookup } from './isbn-lookup';

const found: IsbnLookupResult = {
    volume_id: 'zyTCAlFPjgYC',
    title: 'The Google Story',
    authors: ['David A. Vise'],
    author: 'David A. Vise',
    publisher: 'Random House',
    published_year: 2005,
    page_count: 207,
    isbn: '9780306406157',
    isbn_formatted: '978-0306406157',
    description: 'Uma história.',
    thumbnail_url: 'https://books.google.com/x.jpg',
    categories: ['Business'],
    category_id: 4,
    category_slug: 'administracao-e-negocios',
};

function Harness({ onFound }: { onFound: (result: IsbnLookupResult) => void }) {
    const [value, setValue] = useState('');

    return <IsbnLookup value={value} onChange={setValue} onFound={onFound} />;
}

describe('IsbnLookup', () => {
    it('masks the ISBN and fills fields from response', async () => {
        const fetchSpy = vi
            .spyOn(window, 'fetch')
            .mockResolvedValue(
                new Response(JSON.stringify({ data: found }), { status: 200 }),
            );
        const onFound = vi.fn();
        render(<Harness onFound={onFound} />);

        await userEvent.type(screen.getByLabelText('ISBN'), '9780306406157');
        expect(screen.getByLabelText('ISBN')).toHaveValue('978-0-306-40615-7');

        await userEvent.click(
            screen.getByRole('button', { name: 'Buscar no Google Books' }),
        );

        await waitFor(() => expect(onFound).toHaveBeenCalledWith(found));
        expect(fetchSpy.mock.calls[0][0] as string).toContain(
            'isbn=9780306406157',
        );
        expect(screen.getByRole('status')).toHaveTextContent(
            'The Google Story',
        );
    });

    it('shows message on 404', async () => {
        vi.spyOn(window, 'fetch').mockResolvedValue(
            new Response(
                JSON.stringify({
                    message:
                        'Nenhum livro encontrado no Google Books para este ISBN.',
                }),
                { status: 404 },
            ),
        );
        const onFound = vi.fn();
        render(<Harness onFound={onFound} />);

        await userEvent.type(screen.getByLabelText('ISBN'), '9780306406157');
        await userEvent.click(
            screen.getByRole('button', { name: 'Buscar no Google Books' }),
        );

        expect(await screen.findByRole('status')).toHaveTextContent(
            'Nenhum livro encontrado',
        );
        expect(onFound).not.toHaveBeenCalled();
    });

    it('does not search with an incomplete ISBN', async () => {
        const fetchSpy = vi.spyOn(window, 'fetch');
        render(<Harness onFound={vi.fn()} />);

        await userEvent.type(screen.getByLabelText('ISBN'), '978030');
        await userEvent.click(
            screen.getByRole('button', { name: 'Buscar no Google Books' }),
        );

        expect(fetchSpy).not.toHaveBeenCalled();
        expect(screen.getByRole('status')).toHaveTextContent(
            'Digite os 10 ou 13 dígitos',
        );
    });
});
