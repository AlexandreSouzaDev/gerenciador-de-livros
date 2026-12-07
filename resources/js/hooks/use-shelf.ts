import { useCallback, useSyncExternalStore } from 'react';
import type { ShelfItem } from '@/types';

/**
 * "Minha estante": livros salvos no navegador, sem precisar de conta.
 * Um store único no módulo mantém todas as instâncias do hook (e outras
 * abas, via evento `storage`) sincronizadas.
 */
export const SHELF_KEY = 'gl:estante:v1';

const EMPTY: ShelfItem[] = [];
const listeners = new Set<() => void>();
let cache: { raw: string | null; items: ShelfItem[] } = {
    raw: null,
    items: EMPTY,
};

function isShelfItem(value: unknown): value is ShelfItem {
    if (typeof value !== 'object' || value === null) {
        return false;
    }

    const item = value as Record<string, unknown>;

    return (
        typeof item.id === 'number' &&
        typeof item.title === 'string' &&
        typeof item.author === 'string' &&
        (item.cover_url === null || typeof item.cover_url === 'string')
    );
}

function read(): ShelfItem[] {
    let raw: string | null = null;

    try {
        raw = window.localStorage.getItem(SHELF_KEY);
    } catch {
        return EMPTY;
    }

    if (raw === cache.raw) {
        return cache.items;
    }

    let items: ShelfItem[] = EMPTY;

    try {
        const parsed: unknown = raw ? JSON.parse(raw) : [];
        items = Array.isArray(parsed) ? parsed.filter(isShelfItem) : EMPTY;
    } catch {
        items = EMPTY;
    }

    cache = { raw, items };

    return items;
}

function write(items: ShelfItem[]): void {
    try {
        window.localStorage.setItem(SHELF_KEY, JSON.stringify(items));
    } catch {
        // Modo privado ou cota cheia: a estante só não persiste.
    }

    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);

    const onStorage = (event: StorageEvent) => {
        if (event.key === SHELF_KEY) {
            listener();
        }
    };
    window.addEventListener('storage', onStorage);

    return () => {
        listeners.delete(listener);
        window.removeEventListener('storage', onStorage);
    };
}

export type UseShelf = {
    items: ShelfItem[];
    has: (id: number) => boolean;
    toggle: (item: ShelfItem) => void;
    clear: () => void;
};

export function useShelf(): UseShelf {
    const items = useSyncExternalStore(subscribe, read, () => EMPTY);

    const has = useCallback(
        (id: number) => items.some((item) => item.id === id),
        [items],
    );

    const toggle = useCallback((item: ShelfItem) => {
        const current = read();
        const exists = current.some((saved) => saved.id === item.id);

        write(
            exists
                ? current.filter((saved) => saved.id !== item.id)
                : [item, ...current].slice(0, 60),
        );
    }, []);

    const clear = useCallback(() => write([]), []);

    return { items, has, toggle, clear };
}
