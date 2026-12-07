import { Link } from '@inertiajs/react';
import { LogoMark } from '@/components/brand/logo';
import { index as authorsIndex } from '@/routes/authors';
import { index as booksIndex } from '@/routes/books';

const REPOSITORY = 'https://github.com/AlexandreSouzaDev/gerenciador-de-livros';

export function SiteFooter() {
    return (
        <footer className="mt-24 bg-ink text-paper">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
                <div className="max-w-sm">
                    <div className="flex items-center gap-3 text-paper">
                        <LogoMark className="size-10" />
                        <p className="font-display text-xl font-semibold">
                            Gerenciador de Livros
                        </p>
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-paper/75">
                        Catálogo aberto de livros publicados por editoras
                        independentes, com busca no Google Books.
                    </p>
                </div>

                <nav aria-label="Rodapé" className="text-sm">
                    <p className="font-display text-base font-semibold">
                        Explorar
                    </p>
                    <ul className="mt-3 space-y-2 text-paper/80">
                        <li>
                            <Link
                                href={booksIndex.url()}
                                className="hover:text-sun"
                            >
                                Catálogo completo
                            </Link>
                        </li>
                        <li>
                            <Link
                                href={authorsIndex.url()}
                                className="hover:text-sun"
                            >
                                Autores
                            </Link>
                        </li>
                    </ul>
                </nav>

                <div className="text-sm">
                    <p className="font-display text-base font-semibold">
                        Sobre o projeto
                    </p>
                    <ul className="mt-3 space-y-2 text-paper/80">
                        <li>
                            <a
                                href={REPOSITORY}
                                className="hover:text-sun"
                                rel="noreferrer"
                            >
                                Código no GitHub
                            </a>
                        </li>
                        <li>
                            Feito por{' '}
                            <a
                                href="https://alexandresouzadev.github.io/portfolio/"
                                className="underline decoration-sun underline-offset-4 hover:text-sun"
                                rel="noreferrer"
                            >
                                Alexandre de Souza Moreira
                            </a>
                        </li>
                    </ul>
                </div>
            </div>
            <div className="border-t border-paper/10">
                <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-paper/60 sm:px-6 lg:px-8">
                    Dados de livros externos fornecidos pelo Google Books.
                    Endereços consultados na BrasilAPI.
                </p>
            </div>
        </footer>
    );
}
