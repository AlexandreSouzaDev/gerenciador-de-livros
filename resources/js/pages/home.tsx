import { Head, Link, router, usePage } from '@inertiajs/react';
import { Dices, Search } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { BookCard } from '@/components/books/book-card';
import { BookGrid } from '@/components/books/book-grid';
import { ShelfSpines } from '@/components/books/shelf-spines';
import { Carousel } from '@/components/catalog/carousel';
import { CategoryPills } from '@/components/catalog/category-pills';
import { CountUp } from '@/components/catalog/count-up';
import { Faq } from '@/components/catalog/faq';
import type { FaqItem } from '@/components/catalog/faq';
import { SectionHeading } from '@/components/catalog/section-heading';
import { Button } from '@/components/ui/button';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { dashboard, register } from '@/routes';
import { index as booksIndex, search, surprise } from '@/routes/books';
import type { Book, Category } from '@/types';

type HomeProps = {
    featured: Book[];
    recent: Book[];
    categories: Category[];
    stats: { books: number; authors: number; publishers: number };
};

const FAQ: FaqItem[] = [
    {
        question: 'Preciso de conta para ler ou baixar um livro?',
        answer: 'Não. O catálogo é aberto e os PDFs que as editoras disponibilizam podem ser baixados por qualquer pessoa. A conta só é necessária para publicar.',
    },
    {
        question: 'De onde vêm os resultados do Google Books?',
        answer: 'Quando você busca, mostramos primeiro o que está no acervo e, em seguida, títulos da API pública do Google Books. Editoras podem importar um desses títulos para o próprio acervo e revisar os dados antes de publicar.',
    },
    {
        question: 'O que é a Minha estante?',
        answer: 'É uma lista de livros que você guarda neste navegador, tocando no marcador de qualquer livro. Ela não depende de conta e fica só no seu dispositivo.',
    },
    {
        question: 'Quem pode alterar um livro publicado?',
        answer: 'Somente a editora que o publicou. Cada conta vê e edita apenas os próprios livros e autores.',
    },
    {
        question: 'Que arquivos posso enviar?',
        answer: 'Capas em JPG, PNG ou WebP com até 2 MB (mínimo de 200×300 pixels) e o livro em PDF com até 20 MB. Se preferir, use a capa sugerida pelo Google Books ao buscar o ISBN.',
    },
];

const STEPS = [
    {
        title: 'Crie a conta da sua editora',
        text: 'Leva um minuto. Confirmamos o e-mail para manter o acervo confiável.',
        className: 'bg-sun text-ink',
    },
    {
        title: 'Digite só o ISBN',
        text: 'Buscamos título, editora, páginas, sinopse e capa no Google Books. Você revisa e ajusta.',
        className: 'bg-coral text-ink',
    },
    {
        title: 'Publique e compartilhe',
        text: 'O livro entra no catálogo com página própria, busca e download do PDF, se você enviar.',
        className: 'bg-mint text-ink',
    },
];

export default function Home({
    featured,
    recent,
    categories,
    stats,
}: HomeProps) {
    const { auth } = usePage().props;
    const [term, setTerm] = useState('');
    const [shuffling, setShuffling] = useState(false);
    const reducedMotion = useReducedMotion();

    const onSearch = (event: FormEvent) => {
        event.preventDefault();

        if (term.trim().length >= 2) {
            router.get(search.url(), { query: term.trim() });
        }
    };

    const surpriseMe = () => {
        if (reducedMotion) {
            router.visit(surprise.url());

            return;
        }

        setShuffling(true);
        window.setTimeout(() => router.visit(surprise.url()), 600);
    };

    const publishHref = auth.user ? dashboard.url() : register.url();

    return (
        <>
            <Head title="Encontre seu próximo livro" />

            <section className="relative overflow-hidden bg-grape text-white">
                <div className="mx-auto grid max-w-7xl items-end gap-12 px-4 pt-14 pb-0 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:px-8 lg:pt-20">
                    <div className="min-w-0 pb-14 lg:pb-20">
                        <h1 className="max-w-xl text-[clamp(2.5rem,6vw,4.6rem)] leading-[0.95] font-bold tracking-[-0.03em] [font-variation-settings:'opsz'_96,'wdth'_90]">
                            Encontre o próximo livro da sua estante.
                        </h1>
                        <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/85">
                            Pesquise no acervo das editoras daqui e em milhões
                            de títulos do Google Books.
                        </p>

                        <form
                            onSubmit={onSearch}
                            role="search"
                            className="mt-8 flex w-full max-w-lg gap-2 rounded-full bg-white p-1.5 shadow-xl shadow-ink/20"
                        >
                            <label htmlFor="hero-search" className="sr-only">
                                Título, autor ou ISBN
                            </label>
                            <Search
                                className="ml-3 size-5 shrink-0 self-center text-muted-foreground"
                                aria-hidden="true"
                            />
                            <input
                                id="hero-search"
                                value={term}
                                onChange={(event) =>
                                    setTerm(event.target.value)
                                }
                                placeholder="Título, autor ou ISBN"
                                minLength={2}
                                maxLength={120}
                                className="min-w-0 flex-1 bg-transparent px-1 text-base text-ink outline-none placeholder:text-[#57537a]"
                            />
                            <Button
                                type="submit"
                                variant="ink"
                                className="rounded-full px-5"
                            >
                                Buscar
                            </Button>
                        </form>

                        <div className="mt-6 flex flex-wrap gap-3">
                            <Button
                                asChild
                                variant="sun"
                                size="lg"
                                className="rounded-full"
                            >
                                <Link href={booksIndex.url()}>
                                    Explorar o catálogo
                                </Link>
                            </Button>
                            <Button
                                type="button"
                                size="lg"
                                variant="outline"
                                onClick={surpriseMe}
                                disabled={shuffling}
                                className="rounded-full border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                            >
                                <Dices aria-hidden="true" />
                                Me surpreenda
                            </Button>
                        </div>
                    </div>

                    <ShelfSpines
                        books={featured}
                        shuffling={shuffling}
                        className="mx-auto w-full max-w-md lg:mr-0"
                    />
                </div>
            </section>

            <div className="mx-auto max-w-7xl space-y-20 px-4 pt-14 sm:px-6 lg:px-8">
                {categories.length > 0 && (
                    <section aria-labelledby="generos">
                        <SectionHeading
                            id="generos"
                            title="Comece por um gênero"
                        />
                        <CategoryPills categories={categories} />
                    </section>
                )}

                {stats.books === 0 ? (
                    <section className="rounded-3xl bg-sun-soft px-6 py-12 text-center text-ink sm:px-12">
                        <h2 className="text-3xl font-semibold">
                            O acervo ainda está vazio.
                        </h2>
                        <p className="mx-auto mt-3 max-w-md">
                            Seja a primeira editora a publicar um livro por
                            aqui.
                        </p>
                        <Button
                            asChild
                            variant="ink"
                            size="lg"
                            className="mt-6 rounded-full"
                        >
                            <Link href={publishHref}>
                                Publicar o primeiro livro
                            </Link>
                        </Button>
                    </section>
                ) : (
                    <>
                        <section aria-labelledby="destaques">
                            <SectionHeading
                                id="destaques"
                                title="Em destaque"
                                description="Capas que acabaram de chegar ao acervo."
                            />
                            <Carousel label="Em destaque">
                                {featured.map((book, index) => (
                                    <BookCard
                                        key={book.id}
                                        book={book}
                                        eager={index < 3}
                                    />
                                ))}
                            </Carousel>
                        </section>

                        <section aria-labelledby="recentes">
                            <SectionHeading
                                id="recentes"
                                title="Chegaram agora"
                                action={{
                                    label: 'Ver o catálogo completo',
                                    href: booksIndex.url(),
                                }}
                            />
                            <BookGrid books={recent} />
                        </section>
                    </>
                )}
            </div>

            {stats.books > 0 && (
                <section
                    aria-label="O acervo em números"
                    className="mt-20 bg-sun text-ink"
                >
                    <p className="mx-auto max-w-5xl px-4 py-14 text-center font-display text-[clamp(1.5rem,3.4vw,2.6rem)] leading-tight font-semibold sm:px-6 lg:px-8">
                        Hoje o acervo tem{' '}
                        <strong className="text-[1.35em] font-bold">
                            <CountUp to={stats.books} />
                        </strong>{' '}
                        {stats.books === 1 ? 'livro' : 'livros'} de{' '}
                        <strong className="text-[1.35em] font-bold">
                            <CountUp to={stats.authors} />
                        </strong>{' '}
                        {stats.authors === 1 ? 'autor' : 'autores'}, publicados
                        por{' '}
                        <strong className="text-[1.35em] font-bold">
                            <CountUp to={stats.publishers} />
                        </strong>{' '}
                        {stats.publishers === 1 ? 'editora' : 'editoras'}.
                    </p>
                </section>
            )}

            <div className="mx-auto max-w-7xl space-y-20 px-4 pt-20 sm:px-6 lg:px-8">
                <section aria-labelledby="publicar">
                    <SectionHeading
                        id="publicar"
                        title="Publique em três passos"
                        description="Para editoras independentes, coletivos e autores que se publicam."
                    />
                    <ol className="grid gap-4 md:grid-cols-3">
                        {STEPS.map((step, index) => (
                            <li
                                key={step.title}
                                className={`rounded-3xl p-7 ${step.className}`}
                            >
                                <span
                                    className="font-display text-5xl leading-none font-bold"
                                    aria-hidden="true"
                                >
                                    {index + 1}
                                </span>
                                <h3 className="mt-6 text-xl font-semibold">
                                    {step.title}
                                </h3>
                                <p className="mt-2 leading-relaxed">
                                    {step.text}
                                </p>
                            </li>
                        ))}
                    </ol>
                    <Button asChild size="lg" className="mt-8 rounded-full">
                        <Link href={publishHref}>
                            {auth.user
                                ? 'Ir para o meu painel'
                                : 'Criar conta de editora'}
                        </Link>
                    </Button>
                </section>

                <section
                    aria-labelledby="perguntas"
                    className="grid gap-10 lg:grid-cols-[1fr_2fr]"
                >
                    <h2
                        id="perguntas"
                        className="text-3xl font-semibold tracking-tight"
                    >
                        Perguntas frequentes
                    </h2>
                    <Faq items={FAQ} />
                </section>
            </div>
        </>
    );
}
