import { Link } from '@inertiajs/react';
import { external } from '@/routes/books';
import type { ExternalBook } from '@/types';
import { BookCover } from './book-cover';

/** Resultado do Google Books: abre a página do volume (/books/{volumeId}). */
export function ExternalBookCard({ book }: { book: ExternalBook }) {
    return (
        <Link
            href={external.url(book.volume_id)}
            className="group flex gap-4 rounded-2xl p-2 transition-colors hover:bg-muted"
        >
            <BookCover
                decorative
                title={book.title}
                author={book.author}
                coverUrl={book.thumbnail_url}
                className="w-20 shrink-0"
            />
            <span className="min-w-0 py-1">
                <span className="line-clamp-2 block leading-snug font-semibold group-hover:underline">
                    {book.title}
                </span>
                <span className="mt-1 line-clamp-1 block text-sm text-muted-foreground">
                    {book.author}
                </span>
                <span className="mt-2 block text-xs text-muted-foreground">
                    {[book.publisher, book.published_year]
                        .filter(Boolean)
                        .join(', ')}
                </span>
            </span>
        </Link>
    );
}
