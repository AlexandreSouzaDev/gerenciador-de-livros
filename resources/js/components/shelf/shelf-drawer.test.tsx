import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SHELF_KEY } from '@/hooks/use-shelf';
import { openShelf } from '@/lib/events';
import { inertiaMock } from '@/test/inertia';
import { ShelfDrawer } from './shelf-drawer';

vi.mock('@inertiajs/react', () => inertiaMock());

describe('ShelfDrawer', () => {
    it('lists saved books and removes one', async () => {
        localStorage.setItem(
            SHELF_KEY,
            JSON.stringify([
                {
                    id: 1,
                    title: 'Torto Arado',
                    author: 'Itamar Vieira Junior',
                    cover_url: null,
                },
                {
                    id: 2,
                    title: 'Úrsula',
                    author: 'Maria Firmina dos Reis',
                    cover_url: null,
                },
            ]),
        );
        render(<ShelfDrawer />);

        act(() => openShelf());

        expect(
            await screen.findByRole('link', { name: /Torto Arado/ }),
        ).toBeInTheDocument();
        await userEvent.click(
            screen.getByRole('button', {
                name: 'Remover Torto Arado da estante',
            }),
        );

        expect(
            screen.queryByRole('link', { name: /Torto Arado/ }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByRole('link', { name: /Úrsula/ }),
        ).toBeInTheDocument();
    });

    it('explains how to fill an empty shelf', async () => {
        render(<ShelfDrawer />);

        act(() => openShelf());

        expect(
            await screen.findByText(/Sua estante está vazia/),
        ).toBeInTheDocument();
    });
});
