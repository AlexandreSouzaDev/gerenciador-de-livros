/**
 * Substitui @inertiajs/react na prévia: as telas são as mesmas do app,
 * mas a navegação acontece aqui no navegador, com os dados de demonstração.
 */
import { createContext, useContext, useState } from 'react';
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { toast } from 'sonner';

type Ctx = { props: Record<string, any>; url: string; component: string };

export const PageContext = createContext<Ctx>({
    props: {},
    url: '/',
    component: '',
});

type NavigateOptions = {
    preserveScroll?: boolean;
    method?: string;
    data?: Record<string, unknown>;
};

let navigateImpl: (url: string, options?: NavigateOptions) => void = () => {};
const flashListeners = new Set<(event: unknown) => void>();

export function setNavigator(fn: typeof navigateImpl): void {
    navigateImpl = fn;
}

export function emitFlash(flash: Record<string, unknown>): void {
    flashListeners.forEach((listener) => listener({ detail: { flash } }));
}

const toUrl = (href: unknown): string =>
    typeof href === 'string'
        ? href
        : href && typeof href === 'object' && 'url' in href
          ? String((href as { url: string }).url)
          : '/';

function withQuery(url: string, data?: Record<string, unknown>): string {
    if (!data || Object.keys(data).length === 0) {
        return url;
    }

    const [path, existing] = url.split('?');
    const params = new URLSearchParams(existing ?? '');
    for (const [key, value] of Object.entries(data)) {
        if (
            typeof value === 'string' ||
            typeof value === 'number' ||
            typeof value === 'boolean'
        ) {
            params.set(key, String(value));
        }
    }

    return `${path}?${params.toString()}`;
}

export function usePage<T = any>() {
    return useContext(PageContext) as unknown as {
        props: T & Record<string, any>;
        url: string;
        component: string;
    };
}

export const router = {
    visit: (href: unknown, options: NavigateOptions = {}) =>
        navigateImpl(toUrl(href), options),
    get: (
        href: unknown,
        data?: Record<string, unknown>,
        options: NavigateOptions = {},
    ) => navigateImpl(withQuery(toUrl(href), data), options),
    post: (
        href: unknown,
        _data?: unknown,
        options: { onFinish?: () => void } = {},
    ) => {
        navigateImpl(toUrl(href), { method: 'post' });
        options.onFinish?.();
    },
    delete: (href: unknown, options: { onFinish?: () => void } = {}) => {
        navigateImpl(toUrl(href), { method: 'delete' });
        options.onFinish?.();
    },
    reload: () => {},
    flushAll: () => {},
    on: (event: string, listener: (event: unknown) => void) => {
        if (event !== 'flash') {
            return () => {};
        }

        flashListeners.add(listener);

        return () => flashListeners.delete(listener);
    },
};

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: any;
    prefetch?: any;
    method?: any;
    as?: any;
    preserveScroll?: any;
    preserveState?: any;
    only?: any;
};

export function Link({
    href,
    children,
    prefetch: _p,
    method,
    as: _a,
    preserveScroll,
    preserveState: _ps,
    only: _o,
    onClick,
    ...rest
}: LinkProps) {
    const url = toUrl(href);
    const external = /^https?:\/\//.test(url);

    const handle = (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);

        if (
            external ||
            event.defaultPrevented ||
            event.metaKey ||
            event.ctrlKey
        ) {
            return;
        }

        event.preventDefault();
        navigateImpl(url, { preserveScroll: Boolean(preserveScroll), method });
    };

    return (
        <a href={external ? url : '#'} onClick={handle} {...rest}>
            {children}
        </a>
    );
}

export function Head({ title }: { title?: string; children?: ReactNode }) {
    if (title) {
        document.title = `${title} - Gerenciador de Livros (prévia)`;
    }

    return null;
}

export function Deferred({
    children,
}: {
    children: ReactNode;
    data: string;
    fallback: ReactNode;
}) {
    return <>{children}</>;
}

export function Form({
    children,
    ...rest
}: {
    children: any;
    [key: string]: unknown;
}) {
    const action = (rest.action as string | undefined) ?? '';

    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                navigateImpl(action || '/login', { method: 'post' });
            }}
        >
            {typeof children === 'function'
                ? children({
                      processing: false,
                      errors: {},
                      recentlySuccessful: false,
                      resetAndClearErrors: () => {},
                  })
                : children}
        </form>
    );
}

export function useForm<T extends Record<string, any>>(initial: T) {
    const [data, setDataState] = useState<T>(initial);
    const setData = (key: any, value?: any) =>
        setDataState((current) =>
            typeof key === 'function'
                ? key(current)
                : typeof key === 'object'
                  ? key
                  : { ...current, [key]: value },
        );
    const submit = (href: unknown) =>
        navigateImpl(toUrl(href), { method: 'post', data });

    return {
        data,
        setData,
        errors: {} as Record<string, string>,
        processing: false,
        progress: null,
        post: submit,
        put: submit,
        transform: () => {},
        reset: () => {},
        clearErrors: () => {},
    };
}

export function createInertiaApp() {}

export { toast };
