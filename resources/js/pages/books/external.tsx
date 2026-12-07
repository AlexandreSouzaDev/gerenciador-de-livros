import { Head, Link, router, usePage } from '@inertiajs/react';
import { ExternalLink, Import } from 'lucide-react';
import { useState } from 'react';
import { BookCover } from '@/components/books/book-cover';
import { Synopsis } from '@/components/books/synopsis';
import { Button } from '@/components/ui/button';
import { login } from '@/routes';
import { importFromGoogle, show as showBook } from '@/routes/books';
import type { ExternalBook } from '@/types';

type ExternalProps = {
    book: ExternalBook;
    localBookId: number | null;
};

export default function External({ book, localBookId }: ExternalProps) {
    const { auth, errors } = usePage<{ errors: Record<string, string> }>()
        .props;
    const [importing, setImporting] = useState(false);
    const canImport =
        auth.user !== null && auth.user.email_verified_at !== null;

    const details: Array<[string, string | null]> = [
        ['Editora', book.publisher],
        ['Ano', book.published_year ? String(book.published_year) : null],
        [
            'Páginas',
            book.page_count ? book.page_count.toLocaleString('pt-BR') : null,
        ],
        ['ISBN', book.isbn_formatted],
    ];

    const importBook = () => {
        setImporting(true);
        router.post(
            importFromGoogle.url(book.volume_id),
            {},
            { onFinish: () => setImporting(false) },
        );
    };

    return (
        <>
            <Head title={`${book.title} (Google Books)`} />

            <article className="mx-auto grid max-w-7xl gap-10 px-4 pt-10 sm:px-6 md:grid-cols-[minmax(0,18rem)_1fr] lg:gap-16 lg:px-8">
                <div className="mx-auto w-full max-w-[15rem] md:max-w-none">
                    <BookCover
                        title={book.title}
                        author={book.author}
                        coverUrl={book.thumbnail_url}
                        tilt
                        eager
                    />
                </div>

                <div>
                    <p className="inline-block rounded-full bg-mint px-3 py-1 text-xs font-semibold text-ink">
                        Encontrado no Google Books
                    </p>
                    <h1 className="mt-4 text-[clamp(2rem,4.2vw,3.3rem)] leading-[1.04] font-bold tracking-[-0.02em]">
                        {book.title}
                    </h1>
                    <p className="mt-3 text-lg">de {book.author}</p>

                    {localBookId !== null && (
                        <div
                            role="status"
                            className="mt-6 rounded-2xl bg-sun-soft p-4 text-ink"
                        >
                            Este livro já está no acervo.{' '}
                            <Link
                                href={showBook.url(localBookId)}
                                className="font-semibold underline underline-offset-4"
                            >
                                Ver a página dele
                            </Link>
                        </div>
                    )}

                    {errors.volume && (
                        <p
                            role="alert"
                            className="mt-6 rounded-2xl bg-coral-soft p-4 text-ink"
                        >
                            {errors.volume}
                        </p>
                    )}

                    <div className="mt-8 flex flex-wrap gap-3">
                        {localBookId === null &&
                            book.isbn !== null &&
                            (canImport ? (
                                <Button
                                    size="lg"
                                    className="rounded-full"
                                    onClick={importBook}
                                    disabled={importing}
                                >
                                    <Import />
                                    {importing
                                        ? 'Importando…'
                                        : 'Importar para o meu acervo'}
                                </Button>
                            ) : (
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="rounded-full"
                                >
                                    <Link href={login.url()}>
                                        Entre para importar este livro
                                    </Link>
                                </Button>
                            ))}
                        <Button
                            asChild
                            size="lg"
                            variant="ghost"
                            className="rounded-full"
                        >
                            <a
                                href={`https://books.google.com/books?id=${encodeURIComponent(book.volume_id)}`}
                                target="_blank"
                                rel="noreferrer noopener"
                            >
                                <ExternalLink />
                                Ver no Google Books
                                <span className="sr-only">
                                    (abre em nova aba)
                                </span>
                            </a>
                        </Button>
                    </div>

                    <section aria-labelledby="descricao" className="mt-10">
                        <h2 id="descricao" className="text-xl font-semibold">
                            Descrição
                        </h2>
                        <div className="mt-3">
                            <Synopsis text={book.description} />
                        </div>
                    </section>

                    <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-6 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)_minmax(0,0.6fr)_minmax(0,1.4fr)]">
                        {details.map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-sm text-muted-foreground">
                                    {label}
                                </dt>
                                <dd className="mt-0.5 font-medium [overflow-wrap:anywhere]">
                                    {value ?? 'Não informado'}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </article>
        </>
    );
}
