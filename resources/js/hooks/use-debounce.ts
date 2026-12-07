import { useEffect, useState } from 'react';

/** Devolve `value` só depois de `ms` milissegundos sem mudanças. */
export function useDebounce<T>(value: T, ms = 300): T {
    const [debounced, setDebounced] = useState(value);

    useEffect(() => {
        const timer = window.setTimeout(() => setDebounced(value), ms);

        return () => window.clearTimeout(timer);
    }, [value, ms]);

    return debounced;
}
