import { Link } from '@inertiajs/react';
import { categoryDot } from '@/lib/category-colors';
import { cn } from '@/lib/utils';
import { index as booksIndex } from '@/routes/books';
import type { Category, CategoryGroup, CategoryGroups } from '@/types';

type CategorySidebarProps = {
    categories: Category[];
    groups: CategoryGroups;
    active: string | null;
    /** Mantém ordenação e itens por página ao trocar de categoria. */
    query: Record<string, string | number>;
};

/** Lista de categorias agrupada como numa livraria (lateral do catálogo). */
export function CategorySidebar({
    categories,
    groups,
    active,
    query,
}: CategorySidebarProps) {
    const byGroup = (group: CategoryGroup) =>
        categories.filter((category) => category.group === group);
    const linkClass = (isActive: boolean) =>
        cn(
            'flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-muted',
            isActive && 'bg-secondary font-semibold text-foreground',
        );

    return (
        <nav aria-label="Categorias" className="space-y-7">
            <Link
                href={booksIndex.url({
                    query: { ...query, category: undefined, page: undefined },
                })}
                aria-current={active === null ? 'page' : undefined}
                className={linkClass(active === null)}
                preserveScroll
            >
                Todas as categorias
            </Link>

            {(Object.keys(groups) as CategoryGroup[]).map((group) => (
                <div key={group}>
                    <h2 className="px-2.5 font-display text-base font-semibold">
                        {groups[group]}
                    </h2>
                    <ul className="mt-2 space-y-0.5">
                        {byGroup(group).map((category) => {
                            const isActive = category.slug === active;

                            return (
                                <li key={category.id}>
                                    <Link
                                        href={booksIndex.url({
                                            query: {
                                                ...query,
                                                category: category.slug,
                                                page: undefined,
                                            },
                                        })}
                                        aria-current={
                                            isActive ? 'page' : undefined
                                        }
                                        className={linkClass(isActive)}
                                        preserveScroll
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'size-2 shrink-0 rounded-full',
                                                categoryDot[category.color],
                                            )}
                                        />
                                        <span className="flex-1">
                                            {category.name}
                                        </span>
                                        {category.books_count ? (
                                            <span className="text-xs text-muted-foreground tabular-nums">
                                                {category.books_count}
                                            </span>
                                        ) : null}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ))}
        </nav>
    );
}
