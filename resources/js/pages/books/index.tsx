import { Head, router } from '@inertiajs/react';
import { SlidersHorizontal } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookGrid } from '@/components/books/book-grid';
import { CategorySidebar } from '@/components/catalog/category-sidebar';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { index as booksIndex } from '@/routes/books';
import type { Book, Category, CategoryGroups, Paginated } from '@/types';

type Filters = {
    category: string | null;
    sort: 'recent' | 'title' | 'year';
    per_page: number;
};

type CatalogProps = {
    books: Paginated<Book>;
    categories: Category[];
    groups: CategoryGroups;
    filters: Filters;
};

const SORTS: Array<{ value: Filters['sort']; label: string }> = [
    { value: 'recent', label: 'Mais recentes' },
    { value: 'title', label: 'Título (A–Z)' },
    { value: 'year', label: 'Ano de publicação' },
];

export default function Catalog({
    books,
    categories,
    groups,
    filters,
}: CatalogProps) {
    const [list, setList] = useState<Book[]>(books.data);
    const [loading, setLoading] = useState(false);

    // Página 1 substitui a lista; "Carregar mais" (páginas seguintes) acrescenta.
    useEffect(() => {
        setList((previous) =>
            books.meta.current_page > 1
                ? [
                      ...previous,
                      ...books.data.filter(
                          (book) =>
                              !previous.some((item) => item.id === book.id),
                      ),
                  ]
                : books.data,
        );
    }, [books]);

    const current = categories.find(
        (category) => category.slug === filters.category,
    );
    const query = {
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.sort !== 'recent' ? { sort: filters.sort } : {}),
        ...(filters.per_page !== 24 ? { per_page: filters.per_page } : {}),
    };

    const changeSort = (sort: string) => {
        router.get(
            booksIndex.url({
                query: { ...query, sort: sort === 'recent' ? undefined : sort },
            }),
            {},
            { preserveScroll: true },
        );
    };

    const loadMore = () => {
        if (!books.links.next) {
            return;
        }

        setLoading(true);
        router.get(
            books.links.next,
            {},
            {
                only: ['books'],
                preserveScroll: true,
                preserveState: true,
                onFinish: () => setLoading(false),
            },
        );
    };

    const sidebar = (
        <CategorySidebar
            categories={categories}
            groups={groups}
            active={filters.category}
            query={query}
        />
    );

    return (
        <>
            <Head title={current ? `${current.name} — Catálogo` : 'Catálogo'} />

            <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
                    <div>
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                            {current?.name ?? 'Catálogo'}
                        </h1>
                        <p
                            className="mt-2 text-muted-foreground"
                            aria-live="polite"
                        >
                            {books.meta.total === 1
                                ? '1 livro'
                                : `${books.meta.total.toLocaleString('pt-BR')} livros`}
                            {current ? ' nesta categoria' : ' no acervo'}
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="rounded-full lg:hidden"
                                >
                                    <SlidersHorizontal aria-hidden="true" />
                                    Categorias
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="left"
                                className="w-80 overflow-y-auto"
                            >
                                <SheetHeader>
                                    <SheetTitle>Categorias</SheetTitle>
                                    <SheetDescription>
                                        Filtre o catálogo por gênero.
                                    </SheetDescription>
                                </SheetHeader>
                                <div className="px-2 pb-6">{sidebar}</div>
                            </SheetContent>
                        </Sheet>

                        <label htmlFor="ordenacao" className="sr-only">
                            Ordenar por
                        </label>
                        <select
                            id="ordenacao"
                            value={filters.sort}
                            onChange={(event) => changeSort(event.target.value)}
                            className="h-10 rounded-full border border-input bg-card px-4 text-sm font-medium"
                        >
                            {SORTS.map((sort) => (
                                <option key={sort.value} value={sort.value}>
                                    {sort.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="mt-8 grid gap-10 lg:grid-cols-[15rem_1fr]">
                    <aside className="hidden lg:block">
                        <div className="sticky top-24 max-h-[calc(100svh-7rem)] overflow-y-auto pr-2 pb-8">
                            {sidebar}
                        </div>
                    </aside>

                    <div>
                        {list.length === 0 ? (
                            <div className="rounded-3xl bg-coral-soft p-10 text-center text-ink">
                                <h2 className="text-2xl font-semibold">
                                    Nenhum livro aqui ainda.
                                </h2>
                                <p className="mt-2">
                                    Escolha outra categoria ou veja o catálogo
                                    completo.
                                </p>
                                <Button
                                    variant="ink"
                                    className="mt-5 rounded-full"
                                    onClick={() => router.get(booksIndex.url())}
                                >
                                    Ver todas as categorias
                                </Button>
                            </div>
                        ) : (
                            <BookGrid
                                books={list}
                                className="lg:grid-cols-3 xl:grid-cols-4"
                            />
                        )}

                        {books.links.next && (
                            <div className="mt-12 flex flex-col items-center gap-2">
                                <Button
                                    onClick={loadMore}
                                    disabled={loading}
                                    size="lg"
                                    variant="outline"
                                    className="rounded-full px-8"
                                >
                                    {loading
                                        ? 'Carregando…'
                                        : 'Carregar mais livros'}
                                </Button>
                                <p className="text-sm text-muted-foreground">
                                    Mostrando {list.length} de{' '}
                                    {books.meta.total}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
