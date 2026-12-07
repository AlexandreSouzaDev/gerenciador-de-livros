import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SHELF_KEY, useShelf } from './use-shelf';

const book = {
    id: 7,
    title: 'Vidas Secas',
    author: 'Graciliano Ramos',
    cover_url: null,
};

describe('useShelf', () => {
    it('toggles and persists items', () => {
        const { result } = renderHook(() => useShelf());

        act(() => result.current.toggle(book));
        expect(result.current.has(7)).toBe(true);
        expect(
            JSON.parse(localStorage.getItem(SHELF_KEY) ?? '[]'),
        ).toHaveLength(1);

        act(() => result.current.toggle(book));
        expect(result.current.has(7)).toBe(false);
        expect(result.current.items).toEqual([]);
    });

    it('survives corrupted storage', () => {
        localStorage.setItem(SHELF_KEY, '{nao é json');

        const { result } = renderHook(() => useShelf());

        expect(result.current.items).toEqual([]);
        act(() => result.current.toggle(book));
        expect(result.current.items).toHaveLength(1);
    });

    it('ignores malformed entries', () => {
        localStorage.setItem(
            SHELF_KEY,
            JSON.stringify([book, { id: 'x' }, null]),
        );

        const { result } = renderHook(() => useShelf());

        expect(result.current.items).toEqual([book]);
    });

    it('keeps two hook instances in sync', () => {
        const first = renderHook(() => useShelf());
        const second = renderHook(() => useShelf());

        act(() => first.result.current.toggle(book));

        expect(second.result.current.has(7)).toBe(true);
    });

    it('clears everything', () => {
        const { result } = renderHook(() => useShelf());
        act(() => result.current.toggle(book));
        act(() => result.current.clear());

        expect(result.current.items).toEqual([]);
    });
});
