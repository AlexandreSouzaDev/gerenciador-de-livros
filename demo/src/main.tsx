import './demo.css';
import { useEffect, useMemo, useState } from 'react';
import type { ComponentType, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { toast } from 'sonner';
import { Celebration } from '@/components/celebration';
import { CommandPalette } from '@/components/search/command-palette';
import { ShelfDrawer } from '@/components/shelf/shelf-drawer';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import PublicLayout from '@/layouts/public-layout';
import Login from '@/pages/auth/login';
import Register from '@/pages/auth/register';
import AuthorForm from '@/pages/authors/form';
import AuthorsIndex from '@/pages/authors/index';
import AuthorShow from '@/pages/authors/show';
import External from '@/pages/books/external';
import BookForm from '@/pages/books/form';
import Catalog from '@/pages/books/index';
import SearchPage from '@/pages/books/search';
import Show from '@/pages/books/show';
import Dashboard from '@/pages/dashboard';
import ErrorPage from '@/pages/errors/error';
import Home from '@/pages/home';
import type {
    Author,
    Book,
    Category,
    CategoryGroups,
    ExternalBook,
    Paginated,
} from '@/types';
import fixtures from './fixtures.json';
import { emitFlash, PageContext, setNavigator } from './inertia-mock';

/*
 * Rotas da demonstração: as mesmas URLs do Laravel (routes/web.php),
 * resolvidas aqui no navegador com os dados de src/fixtures.json, que
 * espelham o DemoSeeder. Ações que gravariam algo só mostram um aviso.
 */

type Resolved = {
    name: string;
    component: ComponentType<any>;
    props: Record<string, unknown>;
    layout: 'public' | 'app' | 'auth';
    layoutProps?: Record<string, unknown>;
};

const PUBLISHER = 'Editora Vento Sul';
const USER = {
    id: 1,
    name: PUBLISHER,
    email: 'demo@gerenciador.test',
    email_verified_at: '2026-12-01T00:00:00-03:00',
    two_factor_enabled: false,
};

const books = fixtures.books as unknown as Book[];
const authors = fixtures.authors as unknown as Author[];
const categories = fixtures.categories as unknown as Category[];
const groups = fixtures.groups as CategoryGroups;
const myAuthors = authors.slice(0, 7);

const normalize = (text: string) =>
    text
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '')
        .toLowerCase();

const withCan = (book: Book, logged: boolean): Book => {
    const mine = logged && book.publisher === PUBLISHER;

    return { ...book, can: { update: mine, delete: mine } };
};

function paginate<T>(
    items: T[],
    page: number,
    perPage: number,
    path: string,
    query: URLSearchParams,
): Paginated<T> {
    const lastPage = Math.max(1, Math.ceil(items.length / perPage));
    const data = items.slice((page - 1) * perPage, page * perPage);
    const pageUrl = (n: number) => {
        const params = new URLSearchParams(query);
        params.set('page', String(n));

        return `${path}?${params.toString()}`;
    };

    return {
        data,
        links: {
            first: pageUrl(1),
            last: pageUrl(lastPage),
            prev: page > 1 ? pageUrl(page - 1) : null,
            next: page < lastPage ? pageUrl(page + 1) : null,
        },
        meta: {
            current_page: page,
            from: data.length ? (page - 1) * perPage + 1 : null,
            last_page: lastPage,
            per_page: perPage,
            to: data.length ? (page - 1) * perPage + data.length : null,
            total: items.length,
            path,
            links: [
                {
                    url: page > 1 ? pageUrl(page - 1) : null,
                    label: 'Anterior',
                    active: false,
                },
                ...Array.from({ length: lastPage }, (_, i) => ({
                    url: pageUrl(i + 1),
                    label: String(i + 1),
                    active: i + 1 === page,
                })),
                {
                    url: page < lastPage ? pageUrl(page + 1) : null,
                    label: 'Próxima',
                    active: false,
                },
            ],
        },
    };
}

const googleResults: ExternalBook[] = (
    [
        [
            'zyTCAlFPjgYC',
            'A Arte de Contar Histórias',
            'Marta Quaresma',
            'Editora Exemplo',
            2011,
            248,
        ],
        [
            'demoVolume02',
            'Cidades Invisíveis do Brasil',
            'Ruy Tavares',
            'Selo Horizonte',
            2018,
            312,
        ],
        [
            'demoVolume03',
            'O Mar e as Serras de Papel',
            'Lia Fontes',
            'Casa do Livro Aberto',
            2020,
            196,
        ],
        [
            'demoVolume04',
            'Manual do Pequeno Editor',
            'Otto Rezende',
            'Prelo',
            2016,
            154,
        ],
        [
            'demoVolume05',
            'Histórias de Rio e Pedra',
            'Nara Peixoto',
            'Ventania',
            2022,
            228,
        ],
        [
            'demoVolume06',
            'Tipos, Prensas e Leitores',
            'Caio Bastos',
            'Oficina Gráfica',
            2009,
            402,
        ],
    ] as const
).map(([volumeId, title, author, publisher, year, pages]) => ({
    volume_id: volumeId,
    title,
    authors: [author],
    author,
    publisher,
    published_year: year,
    page_count: pages,
    isbn: '9780306406157',
    isbn_formatted: '978-0306406157',
    description: `“${title}” é um título fictício que mostra como ficam os resultados do Google Books.\n\nNo app de verdade, esta página traz os dados reais do volume.`,
    thumbnail_url: null,
    categories: ['Fiction'],
}));

function resolve(url: string, logged: boolean): Resolved {
    const [path, queryString = ''] = url.split('?');
    const query = new URLSearchParams(queryString);
    const parts = path.split('/').filter(Boolean);
    const list = books.map((book) => withCan(book, logged));
    const panel = (title: string) => ({
        breadcrumbs: [
            { title: 'Meu painel', href: '/dashboard' },
            ...(title ? [{ title, href: '#' }] : []),
        ],
    });
    const authorOptions = myAuthors.map(({ id, name }) => ({ id, name }));
    const numeric = (value?: string) =>
        value && /^\d+$/.test(value) ? Number(value) : null;

    if (parts.length === 0) {
        return {
            name: 'home',
            component: Home,
            layout: 'public',
            props: {
                featured: list.slice(0, 7),
                recent: list.slice(0, 10),
                categories: [...categories]
                    .sort((a, b) => (b.books_count ?? 0) - (a.books_count ?? 0))
                    .slice(0, 12),
                stats: {
                    books: books.length,
                    authors: authors.length,
                    publishers: 3,
                },
            },
        };
    }

    if (parts[0] === 'books') {
        const [, second, third] = parts;
        const id = numeric(second);

        if (second === undefined) {
            const category = query.get('category');
            const sort = query.get('sort') ?? 'recent';
            let items = list.filter(
                (book) => !category || book.category?.slug === category,
            );
            if (sort === 'title')
                items = [...items].sort((a, b) =>
                    a.title.localeCompare(b.title, 'pt-BR'),
                );
            if (sort === 'year')
                items = [...items].sort(
                    (a, b) => b.publication_year - a.publication_year,
                );

            return {
                name: 'books/index',
                component: Catalog,
                layout: 'public',
                props: {
                    books: paginate(
                        items,
                        Number(query.get('page') ?? 1),
                        24,
                        '/books',
                        query,
                    ),
                    categories,
                    groups,
                    filters: { category, sort, per_page: 24 },
                },
            };
        }

        if (second === 'search') {
            const term = (query.get('query') ?? '').trim();
            const needle = normalize(term);
            const local = list.filter((book) =>
                normalize(
                    `${book.title} ${book.author?.name} ${book.isbn}`,
                ).includes(needle),
            );

            return {
                name: 'books/search',
                component: SearchPage,
                layout: 'public',
                props: {
                    query: term,
                    local: paginate(local, 1, 24, '/books/search', query),
                    google: { items: googleResults, unavailable: false },
                },
            };
        }

        if (second === 'create') {
            return {
                name: 'books/form',
                component: BookForm,
                layout: 'app',
                layoutProps: panel('Publicar livro'),
                props: {
                    book: null,
                    authors: authorOptions,
                    categories,
                    groups,
                },
            };
        }

        const book =
            id === null ? undefined : list.find((item) => item.id === id);

        if (book && third === 'edit') {
            return {
                name: 'books/form',
                component: BookForm,
                layout: 'app',
                layoutProps: panel('Editar livro'),
                props: { book, authors: authorOptions, categories, groups },
            };
        }

        if (book && third === undefined) {
            return {
                name: 'books/show',
                component: Show,
                layout: 'public',
                props: {
                    book,
                    moreFromAuthor: list
                        .filter(
                            (item) =>
                                item.author?.id === book.author?.id &&
                                item.id !== book.id,
                        )
                        .slice(0, 6),
                    sameCategory: list
                        .filter(
                            (item) =>
                                item.category?.slug === book.category?.slug &&
                                item.id !== book.id,
                        )
                        .slice(0, 6),
                },
            };
        }

        if (id === null && third === undefined) {
            const volume =
                googleResults.find((item) => item.volume_id === second) ??
                googleResults[0];

            return {
                name: 'books/external',
                component: External,
                layout: 'public',
                props: { book: volume, localBookId: null },
            };
        }
    }

    if (parts[0] === 'authors') {
        const [, second, third] = parts;
        const id = numeric(second);
        const canEdit = (author: Author) => ({
            update: logged && author.id <= myAuthors.length,
            delete: false,
        });

        if (second === undefined) {
            return {
                name: 'authors/index',
                component: AuthorsIndex,
                layout: 'public',
                props: {
                    authors: paginate(
                        authors.map((author) => ({
                            ...author,
                            can: canEdit(author),
                        })),
                        1,
                        24,
                        '/authors',
                        query,
                    ),
                },
            };
        }

        if (second === 'create') {
            return {
                name: 'authors/form',
                component: AuthorForm,
                layout: 'app',
                layoutProps: panel('Cadastrar autor'),
                props: { author: null },
            };
        }

        const author =
            id === null ? undefined : authors.find((item) => item.id === id);

        if (author && third === 'edit') {
            return {
                name: 'authors/form',
                component: AuthorForm,
                layout: 'app',
                layoutProps: panel('Editar autor'),
                props: { author: { ...author, can: canEdit(author) } },
            };
        }

        if (author) {
            return {
                name: 'authors/show',
                component: AuthorShow,
                layout: 'public',
                props: {
                    author: { ...author, can: canEdit(author) },
                    books: list.filter((book) => book.author?.id === author.id),
                },
            };
        }
    }

    if (path === '/dashboard') {
        const owned = list.filter((book) => book.publisher === PUBLISHER);

        return {
            name: 'dashboard',
            component: Dashboard,
            layout: 'app',
            layoutProps: panel(''),
            props: {
                stats: {
                    books: owned.length,
                    authors: myAuthors.length,
                    pdfs: owned.filter((book) => book.has_pdf).length,
                },
                books: owned.slice(0, 8),
                authors: myAuthors,
            },
        };
    }

    if (path === '/login') {
        return {
            name: 'auth/login',
            component: Login,
            layout: 'auth',
            layoutProps: {
                title: 'Entre na sua conta',
                description: 'Use o e-mail e a senha da sua editora.',
            },
            props: { canResetPassword: true, canRegister: true },
        };
    }

    if (path === '/register') {
        return {
            name: 'auth/register',
            component: Register,
            layout: 'auth',
            layoutProps: {
                title: 'Crie a conta da sua editora',
                description: 'Com ela você publica livros e cadastra autores.',
            },
            props: {},
        };
    }

    return {
        name: 'errors/error',
        component: ErrorPage,
        layout: 'public',
        props: { status: 404 },
    };
}

/* Endpoints JSON do app (sugestões, ISBN, CEP) respondidos com dados de exemplo. */
const realFetch = window.fetch.bind(window);
const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
    });
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
        typeof input === 'string'
            ? input
            : input instanceof URL
              ? input.href
              : input.url;
    const query = new URLSearchParams(url.split('?')[1] ?? '');

    if (url.startsWith('/books/suggestions')) {
        await wait(120);
        const needle = normalize(query.get('q') ?? '');
        const data = books
            .filter((book) =>
                normalize(`${book.title} ${book.author?.name}`).includes(
                    needle,
                ),
            )
            .slice(0, 8)
            .map((book) => ({
                id: book.id,
                title: book.title,
                author: book.author?.name ?? '',
                cover_url: null,
                url: `/books/${book.id}`,
            }));

        return json({ data });
    }

    if (url.startsWith('/books/lookup')) {
        await wait(500);
        const isbn = query.get('isbn') ?? '';

        if (isbn.startsWith('97865999')) {
            return json(
                {
                    message: 'Este ISBN já está no acervo.',
                    book_url: '/books/1',
                },
                409,
            );
        }

        if (!isbn.startsWith('978')) {
            return json(
                {
                    message:
                        'Nenhum livro encontrado no Google Books para este ISBN.',
                },
                404,
            );
        }

        const category =
            categories.find(
                (item) => item.slug === 'contos-cronicas-e-ensaios',
            ) ?? categories[0];

        return json({
            data: {
                ...googleResults[0],
                author: myAuthors[0].name,
                authors: [myAuthors[0].name],
                isbn,
                category_id: category.id,
                category_slug: category.slug,
            },
        });
    }

    if (url.startsWith('/cep/')) {
        await wait(400);
        const cep = url.replace(/\D/g, '');

        if (cep.startsWith('0')) {
            return json({ message: 'CEP não encontrado.' }, 404);
        }

        return json({
            cep,
            street: 'Avenida Jerônimo Monteiro',
            neighborhood: 'Centro',
            city: 'Vitória',
            state: 'ES',
        });
    }

    return realFetch(input, init);
};

function Root() {
    const [url, setUrl] = useState('/');
    const [logged, setLogged] = useState(false);
    const resolved = useMemo(() => resolve(url, logged), [url, logged]);

    useEffect(() => {
        setNavigator((target, options = {}) => {
            const path = target.split('?')[0];
            const simulated = (message: string) =>
                toast.info(message, {
                    description:
                        'Na demonstração nada é gravado: o back-end Laravel não roda aqui.',
                });

            if (path === '/logout') {
                setLogged(false);
                setUrl('/');
                window.scrollTo({ top: 0 });

                return;
            }

            if (options.method && options.method !== 'get') {
                if (path === '/login' || path === '/register') {
                    setLogged(true);
                    setUrl('/dashboard');
                    toast.success(
                        'Você entrou como Editora Vento Sul (demonstração).',
                    );

                    return;
                }

                if (path === '/books') {
                    emitFlash({ celebrate: true });

                    return simulated('Livro publicado!');
                }

                if (path.startsWith('/books/import/'))
                    return simulated('Livro importado para o acervo.');
                if (path === '/authors') return simulated('Autor cadastrado.');
                if (options.method === 'delete') return simulated('Excluído.');

                return simulated('Alterações salvas.');
            }

            if (/^\/books\/\d+\/download$/.test(path))
                return simulated('Download do PDF.');
            if (path.startsWith('/settings') || path.startsWith('/user/'))
                return simulated('Configurações da conta.');

            let next = target;

            if (path === '/books/surprise') {
                next = `/books/${books[Math.floor(Math.random() * books.length)].id}`;
            }

            if (
                path === '/dashboard' ||
                /^\/(books|authors)\/(create|\d+\/edit)$/.test(path)
            ) {
                setLogged(true);
            }

            setUrl(next);

            if (!options.preserveScroll) {
                window.scrollTo({ top: 0 });
            }
        });
    }, []);

    const Page = resolved.component;
    const page = (
        <Page
            key={resolved.name === 'books/index' ? 'catalog' : url}
            {...resolved.props}
        />
    );
    let wrapped: ReactNode = page;
    if (resolved.layout === 'public')
        wrapped = <PublicLayout>{page}</PublicLayout>;
    if (resolved.layout === 'app')
        wrapped = <AppLayout {...resolved.layoutProps}>{page}</AppLayout>;
    if (resolved.layout === 'auth')
        wrapped = <AuthLayout {...resolved.layoutProps}>{page}</AuthLayout>;

    return (
        <PageContext.Provider
            value={{
                props: {
                    ...resolved.props,
                    name: 'Gerenciador de Livros',
                    auth: { user: logged ? USER : null },
                    sidebarOpen: true,
                    errors: {},
                },
                url,
                component: resolved.name,
            }}
        >
            <TooltipProvider delayDuration={0}>
                {wrapped}
                <CommandPalette />
                <ShelfDrawer />
                <Celebration />
                <Toaster />
                <div className="fixed bottom-4 left-1/2 z-50 flex max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full bg-ink px-4 py-2 text-xs text-paper shadow-xl">
                    <span>Demonstração com dados de exemplo</span>
                    <button
                        type="button"
                        onClick={() => {
                            setLogged(!logged);
                            setUrl(logged ? '/' : '/dashboard');
                            window.scrollTo({ top: 0 });
                        }}
                        className="rounded-full bg-sun px-3 py-1 font-semibold text-ink"
                    >
                        {logged ? 'Ver como visitante' : 'Ver como editora'}
                    </button>
                    <a
                        href="https://github.com/AlexandreSouzaDev/gerenciador-de-livros"
                        className="underline underline-offset-2"
                        rel="noreferrer"
                    >
                        Código
                    </a>
                </div>
            </TooltipProvider>
        </PageContext.Provider>
    );
}

const element = document.getElementById('app');

if (element) {
    createRoot(element).render(<Root />);
}
