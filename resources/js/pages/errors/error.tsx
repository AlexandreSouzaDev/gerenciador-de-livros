import { Head, Link } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { home } from '@/routes';
import { index as booksIndex } from '@/routes/books';

const MESSAGES: Record<number, { title: string; text: string }> = {
    403: {
        title: 'Esta página não é sua',
        text: 'Só a editora que publicou pode alterar este conteúdo.',
    },
    404: {
        title: 'Página não encontrada',
        text: 'O endereço pode ter mudado ou o livro foi removido do acervo.',
    },
    419: {
        title: 'Sua sessão expirou',
        text: 'Recarregue a página e tente de novo.',
    },
    429: {
        title: 'Muitas tentativas',
        text: 'Aguarde um minuto antes de tentar novamente.',
    },
    500: {
        title: 'Algo deu errado do nosso lado',
        text: 'O erro foi registrado. Tente de novo em instantes.',
    },
    503: {
        title: 'Serviço indisponível',
        text: 'Um serviço externo não respondeu. Tente de novo em instantes.',
    },
};

export default function ErrorPage({ status }: { status: number }) {
    const message = MESSAGES[status] ?? MESSAGES[500];

    return (
        <>
            <Head title={message.title} />

            <section className="mx-auto flex max-w-3xl flex-col items-center px-4 py-20 text-center sm:px-6">
                <svg viewBox="0 0 160 110" aria-hidden="true" className="w-48">
                    <rect
                        x="22"
                        y="18"
                        width="20"
                        height="80"
                        rx="3"
                        fill="#6d28d9"
                    />
                    <rect
                        x="46"
                        y="30"
                        width="18"
                        height="68"
                        rx="3"
                        fill="#facc15"
                    />
                    <rect
                        x="92"
                        y="60"
                        width="18"
                        height="62"
                        rx="3"
                        fill="#fb7185"
                        transform="rotate(-62 101 91)"
                    />
                    <rect
                        x="10"
                        y="98"
                        width="140"
                        height="6"
                        rx="3"
                        fill="currentColor"
                    />
                </svg>
                <p className="mt-8 font-display text-6xl font-bold text-grape dark:text-primary">
                    {status}
                </p>
                <h1 className="mt-3 text-3xl font-semibold">{message.title}</h1>
                <p className="mt-3 max-w-md text-muted-foreground">
                    {message.text}
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Button asChild className="rounded-full">
                        <Link href={booksIndex.url()}>Voltar ao catálogo</Link>
                    </Button>
                    <Button asChild variant="ghost" className="rounded-full">
                        <Link href={home.url()}>Página inicial</Link>
                    </Button>
                </div>
            </section>
        </>
    );
}
