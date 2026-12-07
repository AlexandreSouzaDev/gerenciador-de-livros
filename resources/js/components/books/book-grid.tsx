import { cn } from '@/lib/utils';
import type { Book } from '@/types';
import { BookCard } from './book-card';

export function BookGrid({
    books,
    className,
}: {
    books: Book[];
    className?: string;
}) {
    return (
        <ul
            className={cn(
                'grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5',
                className,
            )}
        >
            {books.map((book, index) => (
                <li key={book.id}>
                    <BookCard book={book} eager={index < 4} />
                </li>
            ))}
        </ul>
    );
}
