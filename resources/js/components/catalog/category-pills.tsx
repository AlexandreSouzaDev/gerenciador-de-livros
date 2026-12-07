import { Link } from '@inertiajs/react';
import { categoryBlock } from '@/lib/category-colors';
import { cn } from '@/lib/utils';
import { index as booksIndex } from '@/routes/books';
import type { Category } from '@/types';

/** Categorias como blocos de cor — o jeito "vitrine" de entrar no catálogo. */
export function CategoryPills({ categories }: { categories: Category[] }) {
    return (
        <ul className="flex flex-wrap gap-2.5">
            {categories.map((category) => (
                <li key={category.id}>
                    <Link
                        href={booksIndex.url({
                            query: { category: category.slug },
                        })}
                        className={cn(
                            'inline-flex items-baseline gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                            categoryBlock[category.color],
                        )}
                    >
                        {category.name}
                        {category.books_count !== undefined &&
                            category.books_count > 0 && (
                                <span className="text-xs font-medium opacity-75">
                                    {category.books_count}
                                </span>
                            )}
                    </Link>
                </li>
            ))}
        </ul>
    );
}
