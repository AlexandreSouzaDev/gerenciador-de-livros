import { Link, usePage } from '@inertiajs/react';
import { Library, Menu, Moon, Search, Sun } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { useAppearance } from '@/hooks/use-appearance';
import { openSearch, openShelf } from '@/lib/events';
import { cn } from '@/lib/utils';
import { dashboard, home, login, register } from '@/routes';
import { index as authorsIndex } from '@/routes/authors';
import { index as booksIndex } from '@/routes/books';

const links = [
    { label: 'Catálogo', href: booksIndex.url(), match: '/books' },
    { label: 'Autores', href: authorsIndex.url(), match: '/authors' },
];

function isMac(): boolean {
    return (
        typeof navigator !== 'undefined' &&
        /Mac|iPhone|iPad/.test(navigator.platform)
    );
}

export function SiteHeader() {
    const { auth } = usePage().props;
    const { url } = usePage();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    const navLinks = (className: string) =>
        links.map((link) => {
            const active = url.startsWith(link.match);

            return (
                <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                        className,
                        active && 'text-grape dark:text-primary',
                    )}
                >
                    {link.label}
                </Link>
            );
        });

    return (
        <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
                <Link
                    href={home.url()}
                    className="mr-2 rounded-md"
                    aria-label="Gerenciador de Livros, página inicial"
                >
                    <Logo />
                </Link>

                <nav
                    aria-label="Principal"
                    className="hidden items-center gap-1 md:flex"
                >
                    {navLinks(
                        'rounded-full px-3 py-2 text-sm font-medium transition-colors hover:bg-muted',
                    )}
                </nav>

                <button
                    type="button"
                    onClick={openSearch}
                    className="ml-auto flex h-10 min-w-0 items-center gap-2 rounded-full border border-input bg-card px-3 text-sm text-muted-foreground transition-colors hover:border-grape/50 sm:w-72"
                >
                    <Search className="size-4 shrink-0" aria-hidden="true" />
                    <span className="hidden truncate sm:inline">
                        Buscar título, autor ou ISBN
                    </span>
                    <span className="sr-only sm:hidden">Buscar</span>
                    <kbd className="ml-auto hidden rounded-md border border-border bg-muted px-1.5 py-0.5 text-[0.7rem] font-medium sm:inline">
                        {isMac() ? '⌘' : 'Ctrl'} K
                    </kbd>
                </button>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={openShelf}
                    aria-label="Abrir minha estante"
                    className="rounded-full"
                >
                    <Library />
                </Button>

                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                    aria-label={isDark ? 'Usar tema claro' : 'Usar tema escuro'}
                    className="rounded-full"
                >
                    {isDark ? <Sun /> : <Moon />}
                </Button>

                <div className="hidden items-center gap-2 md:flex">
                    {auth.user ? (
                        <Button asChild className="rounded-full">
                            <Link href={dashboard.url()}>Meu painel</Link>
                        </Button>
                    ) : (
                        <>
                            <Button
                                asChild
                                variant="ghost"
                                className="rounded-full"
                            >
                                <Link href={login.url()}>Entrar</Link>
                            </Button>
                            <Button
                                asChild
                                variant="sun"
                                className="rounded-full"
                            >
                                <Link href={register.url()}>
                                    Publicar livros
                                </Link>
                            </Button>
                        </>
                    )}
                </div>

                <Sheet>
                    <SheetTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full md:hidden"
                            aria-label="Abrir menu"
                        >
                            <Menu />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="right" className="w-72">
                        <SheetHeader>
                            <SheetTitle>Menu</SheetTitle>
                        </SheetHeader>
                        <nav
                            aria-label="Menu móvel"
                            className="flex flex-col gap-1 px-4"
                        >
                            {navLinks(
                                'rounded-lg px-3 py-3 text-base font-medium hover:bg-muted',
                            )}
                            <hr className="my-2" />
                            {auth.user ? (
                                <Link
                                    href={dashboard.url()}
                                    className="rounded-lg px-3 py-3 font-medium hover:bg-muted"
                                >
                                    Meu painel
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login.url()}
                                        className="rounded-lg px-3 py-3 font-medium hover:bg-muted"
                                    >
                                        Entrar
                                    </Link>
                                    <Link
                                        href={register.url()}
                                        className="rounded-lg px-3 py-3 font-medium hover:bg-muted"
                                    >
                                        Publicar livros
                                    </Link>
                                </>
                            )}
                        </nav>
                    </SheetContent>
                </Sheet>
            </div>
        </header>
    );
}
