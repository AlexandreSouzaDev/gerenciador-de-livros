import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { RouteFocus } from './route-focus';

type Listener = (event: { detail: { page: { url: string } } }) => void;

const listeners: Listener[] = [];

vi.mock('@inertiajs/react', () => ({
    router: {
        on: (_event: string, callback: Listener) => {
            listeners.push(callback);
            return () => {};
        },
    },
}));

function navigate(url: string) {
    act(() =>
        listeners.forEach((listener) =>
            listener({ detail: { page: { url } } }),
        ),
    );
}

describe('RouteFocus', () => {
    it('moves focus to the page heading when the path changes', () => {
        render(
            <>
                <button type="button">fora</button>
                <main id="conteudo">
                    <h1>Catálogo</h1>
                </main>
                <RouteFocus />
            </>,
        );

        navigate('/');
        screen.getByRole('button', { name: 'fora' }).focus();

        navigate('/books');

        expect(screen.getByRole('heading', { name: 'Catálogo' })).toHaveFocus();
    });

    it('keeps focus when only the query string changes', () => {
        render(
            <>
                <button type="button">carregar mais</button>
                <main id="conteudo">
                    <h1>Catálogo</h1>
                </main>
                <RouteFocus />
            </>,
        );

        navigate('/books');
        screen.getByRole('button', { name: 'carregar mais' }).focus();

        navigate('/books?page=2');

        expect(
            screen.getByRole('button', { name: 'carregar mais' }),
        ).toHaveFocus();
    });
});
