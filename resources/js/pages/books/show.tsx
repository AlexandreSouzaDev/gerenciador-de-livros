import { Head, Link } from '@inertiajs/react';
import { Download, Pencil } from 'lucide-react';
import { BookActions } from '@/components/books/book-actions';
import { BookCard } from '@/components/books/book-card';
import { BookCover } from '@/components/books/book-cover';
import { Synopsis } from '@/components/books/synopsis';
import { Carousel } from '@/components/catalog/carousel';
import { SectionHeading } from '@/components/catalog/section-heading';
import { Button } from '@/components/ui/button';
import { categoryBlock } from '@/lib/category-colors';
import { cn } from '@/lib/utils';
import { show as showAuthor } from '@/routes/authors';
import { edit, index as booksIndex } from '@/routes/books';
import type { Book } from '@/types';

type ShowProps = {
    book: Book;
    moreFromAuthor: Book[];
    sameCategory: Book[];
};

export default function Show({
    book,
    moreFromAuthor,
    sameCategory,
}: ShowProps) {
    const authorName = book.author?.name ?? 'Autor desconhecido';

    const details: Array<[string, string]> = [
        ['Editora', book.publisher],
        ['Ano', String(book.publication_year)],
        ['Páginas', book.pages.toLocaleString('pt-BR')],
        ['ISBN', book.isbn_formatted],
    ];

    return (
        <>
            <Head title={`${book.title}, de ${authorName}`} />

            <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                <nav
                    aria-label="Trilha"
                    className="text-sm text-muted-foreground"
                >
                    <ol className="flex flex-wrap items-center gap-1.5">
                        <li>
                            <Link
                                href={booksIndex.url()}
                                className="hover:text-foreground hover:underline"
                            >
                                Catálogo
                            </Link>
                        </li>
                        {book.category && (
                            <li className="before:mr-1.5 before:content-['/']">
                                <Link
                                    href={booksIndex.url({
                                        query: { category: book.category.slug },
                                    })}
                                    className="hover:text-foreground hover:underline"
                                >
                                    {book.category.name}
                                </Link>
                            </li>
                        )}
                        <li
                            aria-current="page"
                            className="truncate text-foreground before:mr-1.5 before:content-['/']"
                        >
                            {book.title}
                        </li>
                    </ol>
                </nav>

                <article className="mt-8 grid gap-10 md:grid-cols-[minmax(0,20rem)_1fr] lg:gap-16">
                    <div className="mx-auto w-full max-w-[16rem] md:max-w-none">
                        <BookCover
                            title={book.title}
                            author={authorName}
                            coverUrl={book.cover_url}
                            tilt
                            eager
                        />
                    </div>

                    <div>
                        {book.category && (
                            <Link
                                href={booksIndex.url({
                                    query: { category: book.category.slug },
                                })}
                                className={cn(
                                    'inline-block rounded-full px-3 py-1 text-xs font-semibold',
                                    categoryBlock[book.category.color],
                                )}
                            >
                                {book.category.name}
                            </Link>
                        )}
                        <h1 className="mt-4 text-[clamp(2.1rem,4.5vw,3.6rem)] leading-[1.02] font-bold tracking-[-0.02em]">
                            {book.title}
                        </h1>
                        <p className="mt-3 text-lg">
                            de{' '}
                            {book.author ? (
                                <Link
                                    href={showAuthor.url(book.author.id)}
                                    className="font-semibold underline decoration-sun decoration-[3px] underline-offset-4 hover:decoration-grape"
                                >
                                    {book.author.name}
                                </Link>
                            ) : (
                                authorName
                            )}
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            {book.download_url && (
                                <Button
                                    asChild
                                    size="lg"
                                    className="rounded-full"
                                >
                                    <a href={book.download_url}>
                                        <Download />
                                        Baixar PDF
                                    </a>
                                </Button>
                            )}
                            <BookActions
                                item={{
                                    id: book.id,
                                    title: book.title,
                                    author: authorName,
                                    cover_url: book.cover_url,
                                }}
                            />
                            {book.can.update && (
                                <Button
                                    asChild
                                    size="lg"
                                    variant="sun"
                                    className="rounded-full"
                                >
                                    <Link href={edit.url(book.id)}>
                                        <Pencil />
                                        Editar livro
                                    </Link>
                                </Button>
                            )}
                        </div>

                        <section aria-labelledby="sinopse" className="mt-10">
                            <h2 id="sinopse" className="text-xl font-semibold">
                                Sinopse
                            </h2>
                            <div className="mt-3">
                                <Synopsis text={book.synopsis} />
                            </div>
                        </section>

                        <dl className="mt-10 grid max-w-2xl grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-6 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)_minmax(0,0.6fr)_minmax(0,1.4fr)]">
                            {details.map(([label, value]) => (
                                <div key={label}>
                                    <dt className="text-sm text-muted-foreground">
                                        {label}
                                    </dt>
                                    <dd className="mt-0.5 font-medium [overflow-wrap:anywhere]">
                                        {value}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </article>

                {moreFromAuthor.length > 0 && (
                    <section aria-labelledby="mais-do-autor" className="mt-20">
                        <SectionHeading
                            id="mais-do-autor"
                            title={`Mais de ${authorName}`}
                        />
                        <Carousel label={`Mais de ${authorName}`}>
                            {moreFromAuthor.map((item) => (
                                <BookCard key={item.id} book={item} />
                            ))}
                        </Carousel>
                    </section>
                )}

                {sameCategory.length > 0 && book.category && (
                    <section
                        aria-labelledby="mesma-categoria"
                        className="mt-16"
                    >
                        <SectionHeading
                            id="mesma-categoria"
                            title={`Também em ${book.category.name}`}
                            action={{
                                label: 'Ver a categoria',
                                href: booksIndex.url({
                                    query: { category: book.category.slug },
                                }),
                            }}
                        />
                        <Carousel label={`Também em ${book.category.name}`}>
                            {sameCategory.map((item) => (
                                <BookCard key={item.id} book={item} />
                            ))}
                        </Carousel>
                    </section>
                )}
            </div>
        </>
    );
}
