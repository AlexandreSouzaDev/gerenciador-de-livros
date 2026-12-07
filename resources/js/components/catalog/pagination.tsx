import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import type { Paginated } from '@/types';

/** Paginação numerada a partir do `meta.links` padrão do Laravel. */
export function Pagination({ meta }: { meta: Paginated<unknown>['meta'] }) {
    if (meta.last_page <= 1) {
        return null;
    }

    const links = meta.links.map((link, index) => {
        const isPrev = index === 0;
        const isNext = index === meta.links.length - 1;

        return {
            ...link,
            label: isPrev ? 'Anterior' : isNext ? 'Próxima' : link.label,
        };
    });

    return (
        <nav
            aria-label="Paginação"
            className="mt-12 flex flex-wrap justify-center gap-1.5"
        >
            {links.map((link, index) =>
                link.url ? (
                    <Link
                        key={`${link.label}-${index}`}
                        href={link.url}
                        preserveScroll={false}
                        aria-current={link.active ? 'page' : undefined}
                        className={cn(
                            'grid h-10 min-w-10 place-items-center rounded-full px-3 text-sm font-medium transition-colors',
                            link.active
                                ? 'bg-grape text-white'
                                : 'hover:bg-muted',
                        )}
                    >
                        {link.label}
                    </Link>
                ) : (
                    <span
                        key={`${link.label}-${index}`}
                        className="grid h-10 min-w-10 place-items-center px-3 text-sm text-muted-foreground"
                    >
                        {link.label}
                    </span>
                ),
            )}
        </nav>
    );
}
