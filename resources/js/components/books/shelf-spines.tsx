import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { coverPalette } from '@/lib/cover-palette';
import { cn } from '@/lib/utils';
import { show as showBook } from '@/routes/books';
import type { Book } from '@/types';

type ShelfSpinesProps = {
    books: Book[];
    /** Liga o "embaralhar" do botão Me surpreenda. */
    shuffling?: boolean;
    className?: string;
};

const PLACEHOLDERS = [
    'Romance',
    'Poesia',
    'História',
    'Contos',
    'Ensaios',
    'Ciências',
    'Viagem',
];

/**
 * A prateleira do herói: os livros em destaque como lombadas. É o único
 * momento de animação automática da página (entrada em sequência).
 */
export function ShelfSpines({
    books,
    shuffling = false,
    className,
}: ShelfSpinesProps) {
    const spines = books.slice(0, 7);
    const fillers = PLACEHOLDERS.slice(0, Math.max(0, 5 - spines.length));

    return (
        <div className={cn('relative min-w-0 overflow-x-clip', className)}>
            <ul className="flex h-64 items-end gap-1.5 px-2 sm:h-72">
                {spines.map((book, index) => {
                    const palette = coverPalette(book.title);
                    const last =
                        index === spines.length - 1 && spines.length > 2;
                    const style = {
                        '--lean': last ? '9deg' : '0deg',
                        height: `${72 + ((book.pages ?? 200) % 27)}%`,
                        width: `${2.4 + Math.min(book.title.length, 30) * 0.05}rem`,
                        backgroundImage: `linear-gradient(90deg, rgba(0,0,0,0.14), transparent 22%, transparent 78%, rgba(0,0,0,0.12)), linear-gradient(${palette.from}, ${palette.to})`,
                        color: palette.text,
                        animationDelay: `${index * 70}ms`,
                        transformOrigin: 'bottom left',
                    } as CSSProperties;

                    return (
                        <li
                            key={book.id}
                            style={style}
                            className={cn(
                                'animate-shelf-in rounded-t-[4px] rounded-b-[2px] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.5)] ring-1 ring-white/20 ring-inset',
                                last && 'ml-2',
                                // No celular cabem cinco lombadas; a inclinada continua sendo a última.
                                index >= 4 && !last && 'max-sm:hidden',
                                shuffling && 'motion-safe:animate-bounce',
                            )}
                        >
                            <Link
                                href={showBook.url(book.id)}
                                aria-label={`${book.title}, de ${book.author?.name ?? 'autor desconhecido'}`}
                                className="flex size-full items-center justify-center overflow-hidden rounded-[inherit] px-1 py-3 transition-transform duration-200 hover:-translate-y-2 focus-visible:-translate-y-2"
                            >
                                <span className="max-h-full rotate-180 truncate font-display text-sm leading-none font-semibold whitespace-nowrap [writing-mode:vertical-rl]">
                                    {book.title}
                                </span>
                            </Link>
                        </li>
                    );
                })}
                {fillers.map((label, index) => {
                    const palette = coverPalette(label);

                    return (
                        <li
                            key={label}
                            aria-hidden="true"
                            style={
                                {
                                    height: `${70 + index * 6}%`,
                                    width: '2.6rem',
                                    backgroundImage: `linear-gradient(${palette.from}, ${palette.to})`,
                                    animationDelay: `${(spines.length + index) * 70}ms`,
                                    opacity: 0.55,
                                } as CSSProperties
                            }
                            className="animate-shelf-in rounded-t-[4px] rounded-b-[2px]"
                        />
                    );
                })}
            </ul>
            <div
                aria-hidden="true"
                className="h-3 rounded-full bg-ink shadow-[0_10px_20px_-8px_rgba(0,0,0,0.6)] dark:bg-paper/90"
            />
        </div>
    );
}
