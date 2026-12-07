import { Link } from '@inertiajs/react';
import { Logo } from '@/components/brand/logo';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const SPINES = [
    { color: '#facc15', height: '78%' },
    { color: '#fb7185', height: '64%' },
    { color: '#2dd4bf', height: '88%' },
    { color: '#fbf8f3', height: '70%' },
    { color: '#facc15', height: '58%', lean: true },
];

/**
 * Login, cadastro e recuperação de senha: formulário à direita e, no
 * desktop, um painel roxo com a prateleira da marca.
 */
export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="grid min-h-svh lg:grid-cols-[1fr_minmax(28rem,36rem)]">
            <aside
                aria-hidden="true"
                className="relative hidden flex-col justify-between overflow-hidden bg-grape p-12 text-white lg:flex"
            >
                <p className="max-w-md font-display text-4xl leading-[1.05] font-bold tracking-tight [font-variation-settings:'opsz'_96]">
                    Cada livro publicado aqui ganha uma página, uma busca e um
                    lugar na estante de alguém.
                </p>
                <div>
                    <div className="flex h-56 items-end gap-2">
                        {SPINES.map((spine, index) => (
                            <span
                                key={index}
                                className="w-12 rounded-t-[4px]"
                                style={{
                                    backgroundColor: spine.color,
                                    height: spine.height,
                                    transform: spine.lean
                                        ? 'rotate(10deg)'
                                        : undefined,
                                    transformOrigin: 'bottom left',
                                    marginLeft: spine.lean
                                        ? '0.5rem'
                                        : undefined,
                                }}
                            />
                        ))}
                    </div>
                    <div className="h-3 rounded-full bg-ink" />
                </div>
            </aside>

            <main className="flex flex-col justify-center px-6 py-10 sm:px-12">
                <div className="mx-auto w-full max-w-sm">
                    <Link
                        href={home()}
                        className="inline-block rounded-md"
                        aria-label="Gerenciador de Livros, página inicial"
                    >
                        <Logo />
                    </Link>
                    <div className="mt-10 mb-8 space-y-2">
                        <h1 className="text-3xl font-bold tracking-tight">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-muted-foreground">
                                {description}
                            </p>
                        )}
                    </div>
                    {children}
                </div>
            </main>
        </div>
    );
}
