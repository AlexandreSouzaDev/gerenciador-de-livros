import { Head, Link } from '@inertiajs/react';
import { MapPin, Pencil } from 'lucide-react';
import { AuthorAvatar } from '@/components/authors/author-avatar';
import { BookGrid } from '@/components/books/book-grid';
import { Button } from '@/components/ui/button';
import { edit } from '@/routes/authors';
import { create as createBook } from '@/routes/books';
import type { Author, Book } from '@/types';

export default function AuthorShow({
    author,
    books,
}: {
    author: Author;
    books: Book[];
}) {
    const place = [author.city, author.state].filter(Boolean).join(', ');

    return (
        <>
            <Head title={author.name} />

            <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
                <header className="flex flex-col gap-8 rounded-[2rem] bg-secondary p-8 sm:flex-row sm:items-center sm:p-10">
                    <AuthorAvatar
                        name={author.name}
                        photoUrl={author.photo_url}
                        className="w-32 shrink-0 text-4xl sm:w-40"
                    />
                    <div className="max-w-2xl">
                        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                            {author.name}
                        </h1>
                        {place && (
                            <p className="mt-2 flex items-center gap-1.5 text-muted-foreground">
                                <MapPin className="size-4" aria-hidden="true" />
                                {place}
                            </p>
                        )}
                        {author.bio && (
                            <p className="mt-4 leading-relaxed whitespace-pre-line">
                                {author.bio}
                            </p>
                        )}
                        {author.can.update && (
                            <Button
                                asChild
                                variant="sun"
                                className="mt-6 rounded-full"
                            >
                                <Link href={edit.url(author.id)}>
                                    <Pencil />
                                    Editar autor
                                </Link>
                            </Button>
                        )}
                    </div>
                </header>

                <section aria-labelledby="livros" className="mt-14">
                    <h2
                        id="livros"
                        className="mb-6 text-2xl font-semibold tracking-tight sm:text-3xl"
                    >
                        {books.length === 1
                            ? '1 livro no acervo'
                            : `${books.length} livros no acervo`}
                    </h2>
                    {books.length > 0 ? (
                        <BookGrid books={books} />
                    ) : (
                        <div className="rounded-3xl bg-sun-soft p-8 text-ink">
                            <p>Nenhum livro deste autor foi publicado ainda.</p>
                            {author.can.update && (
                                <Button
                                    asChild
                                    variant="ink"
                                    className="mt-4 rounded-full"
                                >
                                    <Link href={createBook.url()}>
                                        Publicar um livro
                                    </Link>
                                </Button>
                            )}
                        </div>
                    )}
                </section>
            </div>
        </>
    );
}
