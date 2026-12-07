import { router } from '@inertiajs/react';
import { Globe, LoaderCircle, Search } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { BookCover } from '@/components/books/book-cover';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
} from '@/components/ui/dialog';
import { useDebounce } from '@/hooks/use-debounce';
import { OPEN_SEARCH } from '@/lib/events';
import { getJson, isAbortError } from '@/lib/http';
import { cn } from '@/lib/utils';
import { search, suggestions } from '@/routes/books';
import type { Suggestion } from '@/types';

type Status = 'idle' | 'loading' | 'done' | 'error';

type Option = {
    key: string;
    label: string;
    href: string;
    suggestion?: Suggestion;
};

function isTyping(target: EventTarget | null): boolean {
    return (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
            ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    );
}

/**
 * Busca rápida no acervo (Ctrl/⌘+K, "/" ou o botão do cabeçalho).
 * Combobox ARIA: setas navegam, Enter abre, Esc fecha.
 */
export function CommandPalette() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [items, setItems] = useState<Suggestion[]>([]);
    const [status, setStatus] = useState<Status>('idle');
    const [error, setError] = useState('');
    const [active, setActive] = useState(0);
    const debounced = useDebounce(query.trim(), 250);
    const listId = useId();

    useEffect(() => {
        const onOpen = () => setOpen(true);
        const onKey = (event: globalThis.KeyboardEvent) => {
            const shortcut =
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k';
            const slash = event.key === '/' && !isTyping(event.target);

            if (shortcut || slash) {
                event.preventDefault();
                setOpen(true);
            }
        };

        window.addEventListener(OPEN_SEARCH, onOpen);
        window.addEventListener('keydown', onKey);

        return () => {
            window.removeEventListener(OPEN_SEARCH, onOpen);
            window.removeEventListener('keydown', onKey);
        };
    }, []);

    useEffect(() => {
        if (debounced.length < 2) {
            setItems([]);
            setStatus('idle');

            return;
        }

        const controller = new AbortController();
        setStatus('loading');

        getJson<{ data: Suggestion[] }>(
            suggestions.url({ query: { q: debounced } }),
            { signal: controller.signal },
        )
            .then((response) => {
                setItems(response.data);
                setStatus('done');
                setActive(0);
            })
            .catch((reason: unknown) => {
                if (isAbortError(reason)) {
                    return;
                }

                setItems([]);
                setStatus('error');
                setError(
                    reason instanceof Error
                        ? reason.message
                        : 'Não foi possível buscar agora.',
                );
            });

        return () => controller.abort();
    }, [debounced]);

    const options: Option[] = [
        ...items.map((item) => ({
            key: `book-${item.id}`,
            label: item.title,
            href: item.url,
            suggestion: item,
        })),
        ...(debounced.length >= 2 && status !== 'loading'
            ? [
                  {
                      key: 'google',
                      label: `Buscar “${debounced}” no Google Books`,
                      href: search.url({ query: { query: debounced } }),
                  },
              ]
            : []),
    ];

    const go = (option: Option | undefined) => {
        if (!option) {
            return;
        }

        setOpen(false);
        router.visit(option.href);
    };

    const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActive((current) => Math.min(current + 1, options.length - 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActive((current) => Math.max(current - 1, 0));
        } else if (event.key === 'Enter') {
            event.preventDefault();
            go(options[active]);
        }
    };

    const onOpenChange = (next: boolean) => {
        setOpen(next);

        if (!next) {
            setQuery('');
            setActive(0);
        }
    };

    const optionId = (index: number) => `${listId}-${index}`;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="top-[12vh] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl">
                <DialogTitle className="sr-only">Buscar livros</DialogTitle>
                <DialogDescription className="sr-only">
                    Digite título, autor ou ISBN. Use as setas para escolher e
                    Enter para abrir.
                </DialogDescription>

                <div className="flex items-center gap-3 border-b border-border px-4">
                    {status === 'loading' ? (
                        <LoaderCircle
                            className="size-5 shrink-0 animate-spin text-muted-foreground"
                            aria-hidden="true"
                        />
                    ) : (
                        <Search
                            className="size-5 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />
                    )}
                    <input
                        autoFocus
                        role="combobox"
                        aria-label="Buscar no acervo"
                        aria-expanded={options.length > 0}
                        aria-controls={listId}
                        aria-autocomplete="list"
                        aria-activedescendant={
                            options.length > 0 ? optionId(active) : undefined
                        }
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        onKeyDown={onKeyDown}
                        placeholder="Título, autor ou ISBN"
                        maxLength={120}
                        className="h-14 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                    />
                </div>

                <div className="max-h-[min(60vh,28rem)] overflow-y-auto p-2">
                    {debounced.length < 2 && (
                        <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                            Digite pelo menos 2 letras para buscar no acervo.
                        </p>
                    )}

                    {status === 'error' && (
                        <p
                            role="alert"
                            className="px-3 py-3 text-sm text-destructive"
                        >
                            {error}
                        </p>
                    )}

                    {status === 'done' && items.length === 0 && (
                        <p className="px-3 pt-3 pb-1 text-sm text-muted-foreground">
                            Nada no acervo com “{debounced}”. Que tal procurar
                            fora dele?
                        </p>
                    )}

                    <ul id={listId} role="listbox" aria-label="Resultados">
                        {options.map((option, index) => (
                            <li
                                key={option.key}
                                id={optionId(index)}
                                role="option"
                                aria-selected={index === active}
                                onMouseMove={() => setActive(index)}
                                onClick={() => go(option)}
                                className={cn(
                                    'flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2',
                                    index === active && 'bg-secondary',
                                )}
                            >
                                {option.suggestion ? (
                                    <>
                                        <BookCover
                                            decorative
                                            title={option.suggestion.title}
                                            coverUrl={
                                                option.suggestion.cover_url
                                            }
                                            className="w-9 shrink-0"
                                        />
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium">
                                                {option.label}
                                            </span>
                                            <span className="block truncate text-sm text-muted-foreground">
                                                {option.suggestion.author}
                                            </span>
                                        </span>
                                    </>
                                ) : (
                                    <>
                                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-mint text-ink">
                                            <Globe
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="font-medium">
                                            {option.label}
                                        </span>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            </DialogContent>
        </Dialog>
    );
}
