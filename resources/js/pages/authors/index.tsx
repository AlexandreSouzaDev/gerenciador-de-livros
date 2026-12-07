import { Head, Link } from '@inertiajs/react';
import { AuthorAvatar } from '@/components/authors/author-avatar';
import { Pagination } from '@/components/catalog/pagination';
import { show as showAuthor } from '@/routes/authors';
import type { Author, Paginated } from '@/types';

export default function AuthorsIndex({
    authors,
}: {
    authors: Paginated<Author>;
}) {
    return (
        <>
            <Head title="Autores" />

            <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                    Autores
                </h1>
                <p className="mt-2 text-muted-foreground">
                    {authors.meta.total === 1
                        ? '1 autor'
                        : `${authors.meta.total} autores`}{' '}
                    com livros publicados pelas editoras do acervo.
                </p>

                {authors.data.length === 0 ? (
                    <p className="mt-10 rounded-3xl bg-mint-soft p-8 text-ink">
                        Ainda não há autores cadastrados.
                    </p>
                ) : (
                    <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                        {authors.data.map((author) => (
                            <li key={author.id}>
                                <Link
                                    href={showAuthor.url(author.id)}
                                    className="group block text-center"
                                >
                                    <AuthorAvatar
                                        name={author.name}
                                        photoUrl={author.photo_url}
                                        className="mx-auto w-28 text-3xl transition-transform duration-200 group-hover:scale-105"
                                    />
                                    <span className="mt-3 block leading-snug font-semibold group-hover:underline">
                                        {author.name}
                                    </span>
                                    <span className="mt-0.5 block text-sm text-muted-foreground">
                                        {author.books_count === 1
                                            ? '1 livro'
                                            : `${author.books_count ?? 0} livros`}
                                        {author.state
                                            ? `, ${author.state}`
                                            : ''}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                )}

                <Pagination meta={authors.meta} />
            </div>
        </>
    );
}
