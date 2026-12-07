import { Link } from '@inertiajs/react';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useShelf } from '@/hooks/use-shelf';
import { cn } from '@/lib/utils';
import { show as showAuthor } from '@/routes/authors';
import { show as showBook } from '@/routes/books';
import type { Book } from '@/types';
import { BookCover } from './book-cover';

type BookCardProps = {
    book: Pick<
        Book,
        'id' | 'title' | 'author' | 'cover_url' | 'publication_year'
    >;
    eager?: boolean;
    className?: string;
};

export function BookCard({ book, eager = false, className }: BookCardProps) {
    const shelf = useShelf();
    const saved = shelf.has(book.id);
    const authorName = book.author?.name ?? 'Autor desconhecido';

    return (
        <article className={cn('group relative', className)}>
            <Link
                href={showBook.url(book.id)}
                className="block rounded-[var(--radius-book)]"
            >
                <BookCover
                    decorative
                    title={book.title}
                    author={authorName}
                    coverUrl={book.cover_url}
                    eager={eager}
                    className="transition-transform duration-200 group-hover:-translate-y-1"
                />
                <h3 className="mt-3 line-clamp-2 font-sans text-[0.95rem] leading-snug font-semibold">
                    {book.title}
                </h3>
            </Link>
            {book.author ? (
                <Link
                    href={showAuthor.url(book.author.id)}
                    className="mt-0.5 block text-sm text-muted-foreground hover:text-foreground hover:underline"
                >
                    {book.author.name}
                </Link>
            ) : (
                <p className="mt-0.5 text-sm text-muted-foreground">
                    {authorName}
                </p>
            )}

            <button
                type="button"
                aria-pressed={saved}
                aria-label={`${saved ? 'Remover' : 'Salvar'} ${book.title} ${saved ? 'da' : 'na'} estante`}
                onClick={() =>
                    shelf.toggle({
                        id: book.id,
                        title: book.title,
                        author: authorName,
                        cover_url: book.cover_url,
                    })
                }
                className={cn(
                    'absolute top-2 right-2 grid size-9 place-items-center rounded-full bg-card/90 text-ink shadow-sm backdrop-blur transition-opacity dark:text-foreground',
                    saved
                        ? 'opacity-100'
                        : 'opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100',
                )}
            >
                {saved ? (
                    <BookmarkCheck className="size-4 text-grape dark:text-primary" />
                ) : (
                    <Bookmark className="size-4" />
                )}
            </button>
        </article>
    );
}
