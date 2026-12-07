import { Deferred, Head, router } from '@inertiajs/react';
import { CloudOff, Search as SearchIcon } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { BookGrid } from '@/components/books/book-grid';
import { ExternalBookCard } from '@/components/books/external-book-card';
import { Pagination } from '@/components/catalog/pagination';
import { Tabs } from '@/components/catalog/tabs';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { search } from '@/routes/books';
import type { Book, ExternalBook, Paginated } from '@/types';

type SearchProps = {
    query: string;
    local: Paginated<Book>;
    google?: { items: ExternalBook[]; unavailable: boolean };
};

function GoogleResults({ google }: { google?: SearchProps['google'] }) {
    if (!google) {
        return null;
    }

    if (google.unavailable) {
        return (
            <div
                role="status"
                className="flex gap-3 rounded-2xl bg-coral-soft p-5 text-ink"
            >
                <CloudOff
                    className="mt-0.5 size-5 shrink-0"
                    aria-hidden="true"
                />
                <p>
                    O Google Books não respondeu agora. Os resultados do acervo
                    continuam disponíveis na outra aba; tente esta de novo em
                    alguns instantes.
                </p>
            </div>
        );
    }

    if (google.items.length === 0) {
        return (
            <p className="text-muted-foreground">
                O Google Books não encontrou nada com esse termo.
            </p>
        );
    }

    return (
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {google.items.map((book) => (
                <li key={book.volume_id}>
                    <ExternalBookCard book={book} />
                </li>
            ))}
        </ul>
    );
}

function GoogleSkeleton() {
    return (
        <ul
            aria-label="Carregando resultados do Google Books"
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
            {Array.from({ length: 6 }, (_, index) => (
                <li key={index} className="flex gap-4 p-2">
                    <Skeleton className="aspect-[2/3] w-20" />
                    <div className="flex-1 space-y-2 py-1">
                        <Skeleton className="h-4 w-4/5" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function SearchPage({ query, local, google }: SearchProps) {
    const [term, setTerm] = useState(query);
    const [tab, setTab] = useState(local.meta.total > 0 ? 'acervo' : 'google');

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (term.trim().length >= 2) {
            router.get(search.url(), { query: term.trim() });
        }
    };

    return (
        <>
            <Head title={`Busca: ${query}`} />

            <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    Resultados para “{query}”
                </h1>

                <form
                    onSubmit={submit}
                    role="search"
                    className="mt-6 flex max-w-2xl gap-2"
                >
                    <label htmlFor="busca" className="sr-only">
                        Título, autor ou ISBN
                    </label>
                    <div className="relative flex-1">
                        <SearchIcon
                            className="absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <input
                            id="busca"
                            value={term}
                            onChange={(event) => setTerm(event.target.value)}
                            minLength={2}
                            maxLength={120}
                            className="h-12 w-full rounded-full border border-input bg-card pr-4 pl-11 text-base"
                        />
                    </div>
                    <Button
                        type="submit"
                        size="lg"
                        className="h-12 rounded-full px-6"
                    >
                        Buscar
                    </Button>
                </form>

                <div className="mt-10">
                    <Tabs
                        label="Onde buscar"
                        value={tab}
                        onChange={setTab}
                        tabs={[
                            {
                                id: 'acervo',
                                label: `No acervo (${local.meta.total})`,
                                panel:
                                    local.data.length > 0 ? (
                                        <>
                                            <BookGrid books={local.data} />
                                            <Pagination meta={local.meta} />
                                        </>
                                    ) : (
                                        <div className="rounded-3xl bg-sun-soft p-8 text-ink">
                                            <p className="font-display text-xl font-semibold">
                                                Nada no acervo com “{query}”.
                                            </p>
                                            <p className="mt-2">
                                                Confira a aba do Google Books ou
                                                tente buscar pelo ISBN.
                                            </p>
                                            <Button
                                                variant="ink"
                                                className="mt-4 rounded-full"
                                                onClick={() => setTab('google')}
                                            >
                                                Ver resultados do Google Books
                                            </Button>
                                        </div>
                                    ),
                            },
                            {
                                id: 'google',
                                label: 'No Google Books',
                                panel: (
                                    <Deferred
                                        data="google"
                                        fallback={<GoogleSkeleton />}
                                    >
                                        <GoogleResults google={google} />
                                    </Deferred>
                                ),
                            },
                        ]}
                    />
                </div>
            </div>
        </>
    );
}
