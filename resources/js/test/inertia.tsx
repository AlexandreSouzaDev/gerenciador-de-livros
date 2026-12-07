/**
 * Mock mínimo de @inertiajs/react para testes de componentes.
 * Uso: vi.mock('@inertiajs/react', () => inertiaMock({ auth: { user: null } }))
 */
import type { AnchorHTMLAttributes, ReactNode } from 'react';
import { vi } from 'vitest';

export const router = {
    visit: vi.fn(),
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
    reload: vi.fn(),
    on: vi.fn(() => () => {}),
};

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
    href: string | { url: string };
    children?: ReactNode;
    prefetch?: boolean;
    method?: string;
    as?: string;
    preserveScroll?: boolean;
};

export function inertiaMock(props: Record<string, unknown> = {}) {
    return {
        router,
        usePage: () => ({
            props: {
                name: 'Gerenciador de Livros',
                auth: { user: null },
                ...props,
            },
            url: '/',
            component: 'home',
        }),
        Link: ({
            href,
            children,
            prefetch: _p,
            method: _m,
            as: _a,
            preserveScroll: _s,
            ...rest
        }: LinkProps) => (
            <a href={typeof href === 'string' ? href : href.url} {...rest}>
                {children}
            </a>
        ),
        Head: ({ children }: { children?: ReactNode }) => <>{children}</>,
    };
}
