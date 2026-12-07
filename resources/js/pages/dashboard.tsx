import { Head, Link, usePage } from '@inertiajs/react';
import { BookPlus, Globe, Pencil, UserPlus } from 'lucide-react';
import { AuthorAvatar } from '@/components/authors/author-avatar';
import { BookCover } from '@/components/books/book-cover';
import { Button } from '@/components/ui/button';
import { openSearch } from '@/lib/events';
import { dashboard } from '@/routes';
import {
    create as createAuthor,
    edit as editAuthor,
    show as showAuthor,
} from '@/routes/authors';
import {
    create as createBook,
    edit as editBook,
    show as showBook,
} from '@/routes/books';
import type { Author, Book } from '@/types';

type DashboardProps = {
    stats: { books: number; authors: number; pdfs: number };
    books: Book[];
    authors: Author[];
};

export default function Dashboard({ stats, books, authors }: DashboardProps) {
    const { auth } = usePage().props;
    const firstName = auth.user?.name.split(' ')[0] ?? '';

    const tiles = [
        {
            label: stats.books === 1 ? 'livro publicado' : 'livros publicados',
            value: stats.books,
            className: 'bg-sun text-ink',
        },
        {
            label:
                stats.authors === 1
                    ? 'autor cadastrado'
                    : 'autores cadastrados',
            value: stats.authors,
            className: 'bg-coral text-ink',
        },
        {
            label: stats.pdfs === 1 ? 'livro com PDF' : 'livros com PDF',
            value: stats.pdfs,
            className: 'bg-mint text-ink',
        },
    ];

    return (
        <>
            <Head title="Meu painel" />

            <div className="mx-auto w-full max-w-6xl space-y-12 px-4 py-8 sm:px-6">
                <header className="flex flex-wrap items-end justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Olá, {firstName}.
                        </h1>
                        <p className="mt-1 text-muted-foreground">
                            Este é o acervo da sua editora.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild size="lg" className="rounded-full">
                            <Link href={createBook.url()}>
                                <BookPlus />
                                Publicar livro
                            </Link>
                        </Button>
                        <Button
                            asChild
                            size="lg"
                            variant="outline"
                            className="rounded-full"
                        >
                            <Link href={createAuthor.url()}>
                                <UserPlus />
                                Cadastrar autor
                            </Link>
                        </Button>
                        <Button
                            size="lg"
                            variant="ghost"
                            className="rounded-full"
                            onClick={openSearch}
                        >
                            <Globe />
                            Importar do Google Books
                        </Button>
                    </div>
                </header>

                <dl className="grid gap-4 sm:grid-cols-3">
                    {tiles.map((tile) => (
                        <div
                            key={tile.label}
                            className={`flex flex-col-reverse rounded-3xl p-6 ${tile.className}`}
                        >
                            <dt className="font-medium">{tile.label}</dt>
                            <dd className="font-display text-5xl leading-none font-bold tabular-nums">
                                {tile.value.toLocaleString('pt-BR')}
                            </dd>
                        </div>
                    ))}
                </dl>

                {stats.books === 0 && (
                    <section className="rounded-3xl bg-grape-soft p-8 text-ink">
                        <h2 className="text-2xl font-semibold">
                            Seu primeiro livro em dois passos
                        </h2>
                        <ol className="mt-4 list-decimal space-y-2 pl-5">
                            <li>
                                {stats.authors === 0 ? (
                                    <Link
                                        href={createAuthor.url()}
                                        className="font-semibold underline underline-offset-4"
                                    >
                                        Cadastre o autor
                                    </Link>
                                ) : (
                                    <span className="line-through opacity-70">
                                        Cadastre o autor
                                    </span>
                                )}{' '}
                                — nome, foto e, se quiser, o endereço pelo CEP.
                            </li>
                            <li>
                                <Link
                                    href={createBook.url()}
                                    className="font-semibold underline underline-offset-4"
                                >
                                    Publique o livro
                                </Link>{' '}
                                — digite o ISBN e deixe o Google Books preencher
                                o resto.
                            </li>
                        </ol>
                    </section>
                )}

                {books.length > 0 && (
                    <section aria-labelledby="meus-livros">
                        <h2
                            id="meus-livros"
                            className="mb-4 text-2xl font-semibold"
                        >
                            Últimos livros publicados
                        </h2>
                        <ul className="divide-y divide-border rounded-3xl border border-border bg-card">
                            {books.map((book) => (
                                <li
                                    key={book.id}
                                    className="flex items-center gap-4 p-4"
                                >
                                    <BookCover
                                        decorative
                                        title={book.title}
                                        coverUrl={book.cover_url}
                                        className="w-12 shrink-0"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={showBook.url(book.id)}
                                            className="block truncate font-semibold hover:underline"
                                        >
                                            {book.title}
                                        </Link>
                                        <p className="truncate text-sm text-muted-foreground">
                                            {[
                                                book.author?.name,
                                                book.category?.name,
                                                book.publication_year,
                                            ]
                                                .filter(Boolean)
                                                .join(', ')}
                                        </p>
                                    </div>
                                    {book.has_pdf && (
                                        <span className="hidden rounded-full bg-mint-soft px-2.5 py-1 text-xs font-semibold text-ink sm:inline">
                                            PDF
                                        </span>
                                    )}
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="sm"
                                        className="rounded-full"
                                    >
                                        <Link
                                            href={editBook.url(book.id)}
                                            aria-label={`Editar ${book.title}`}
                                        >
                                            <Pencil />
                                            <span className="hidden sm:inline">
                                                Editar
                                            </span>
                                        </Link>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}

                {authors.length > 0 && (
                    <section aria-labelledby="meus-autores">
                        <h2
                            id="meus-autores"
                            className="mb-4 text-2xl font-semibold"
                        >
                            Seus autores
                        </h2>
                        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {authors.map((author) => (
                                <li
                                    key={author.id}
                                    className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3"
                                >
                                    <AuthorAvatar
                                        name={author.name}
                                        photoUrl={author.photo_url}
                                        className="w-11 text-sm"
                                    />
                                    <div className="min-w-0 flex-1">
                                        <Link
                                            href={showAuthor.url(author.id)}
                                            className="block truncate font-semibold hover:underline"
                                        >
                                            {author.name}
                                        </Link>
                                        <p className="text-sm text-muted-foreground">
                                            {author.books_count === 1
                                                ? '1 livro'
                                                : `${author.books_count ?? 0} livros`}
                                        </p>
                                    </div>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-full"
                                    >
                                        <Link
                                            href={editAuthor.url(author.id)}
                                            aria-label={`Editar ${author.name}`}
                                        >
                                            <Pencil />
                                        </Link>
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    </section>
                )}
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [{ title: 'Meu painel', href: dashboard() }],
};
