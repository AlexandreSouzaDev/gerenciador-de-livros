import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { openSearch } from '@/lib/events';
import { inertiaMock, router } from '@/test/inertia';
import { CommandPalette } from './command-palette';

vi.mock('@inertiajs/react', () => inertiaMock());

type FetchCall = {
    url: string;
    signal?: AbortSignal;
    resolve: (body: unknown) => void;
};

let calls: FetchCall[] = [];

function respond(call: FetchCall, titles: string[]) {
    call.resolve({
        data: titles.map((title, index) => ({
            id: index + 1,
            title,
            author: 'Autora',
            cover_url: null,
            url: `/books/${index + 1}`,
        })),
    });
}

beforeEach(() => {
    calls = [];
    vi.spyOn(window, 'fetch').mockImplementation((input, init) => {
        return new Promise((resolve, reject) => {
            const call: FetchCall = {
                url:
                    typeof input === 'string'
                        ? input
                        : input instanceof URL
                          ? input.href
                          : input.url,
                signal: init?.signal ?? undefined,
                resolve: (body) =>
                    resolve(
                        new Response(JSON.stringify(body), { status: 200 }),
                    ),
            };
            init?.signal?.addEventListener('abort', () =>
                reject(new DOMException('Aborted', 'AbortError')),
            );
            calls.push(call);
        });
    });
});

afterEach(() => {
    router.visit.mockClear();
});

describe('CommandPalette', () => {
    it('opens with ctrl+k and focuses input', async () => {
        render(<CommandPalette />);

        await userEvent.keyboard('{Control>}k{/Control}');

        expect(
            await screen.findByRole('combobox', { name: 'Buscar no acervo' }),
        ).toHaveFocus();
    });

    it('opens from the global search event', async () => {
        render(<CommandPalette />);

        act(() => openSearch());

        expect(
            await screen.findByRole('combobox', { name: 'Buscar no acervo' }),
        ).toBeInTheDocument();
    });

    it('aborts stale request and shows latest results', async () => {
        render(<CommandPalette />);
        act(() => openSearch());
        const input = await screen.findByRole('combobox', {
            name: 'Buscar no acervo',
        });

        await userEvent.type(input, 'do');
        await waitFor(() => expect(calls).toHaveLength(1));

        await userEvent.type(input, 'm');
        await waitFor(() => expect(calls).toHaveLength(2));

        expect(calls[0].signal?.aborted).toBe(true);
        expect(calls[1].url).toContain('dom');

        await act(async () => respond(calls[1], ['Dom Casmurro']));

        expect(
            await screen.findByRole('option', { name: /Dom Casmurro/ }),
        ).toBeInTheDocument();
    });

    it('arrow keys move selection and enter visits book', async () => {
        render(<CommandPalette />);
        act(() => openSearch());
        const input = await screen.findByRole('combobox', {
            name: 'Buscar no acervo',
        });

        await userEvent.type(input, 'sertão');
        await waitFor(() => expect(calls).toHaveLength(1));
        await act(async () =>
            respond(calls[0], ['Grande Sertão', 'Os Sertões']),
        );
        await screen.findByRole('option', { name: /Os Sertões/ });

        await userEvent.keyboard('{ArrowDown}');
        expect(
            screen.getByRole('option', { name: /Os Sertões/ }),
        ).toHaveAttribute('aria-selected', 'true');

        await userEvent.keyboard('{Enter}');
        expect(router.visit).toHaveBeenCalledWith('/books/2');
    });

    it('offers a Google Books search as the last option', async () => {
        render(<CommandPalette />);
        act(() => openSearch());
        const input = await screen.findByRole('combobox', {
            name: 'Buscar no acervo',
        });

        await userEvent.type(input, 'clarice');
        await waitFor(() => expect(calls).toHaveLength(1));
        await act(async () => respond(calls[0], []));

        expect(
            await screen.findByRole('option', {
                name: /Buscar “clarice” no Google Books/,
            }),
        ).toBeInTheDocument();
    });
});
