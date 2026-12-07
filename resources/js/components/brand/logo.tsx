import { cn } from '@/lib/utils';

/**
 * Marca: três lombadas na prateleira, a última inclinada — o mesmo gesto
 * do herói da página inicial.
 */
export function LogoMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 32 32"
            aria-hidden="true"
            className={cn('size-8 shrink-0', className)}
        >
            <rect x="4" y="6" width="6" height="22" rx="1.5" fill="#6d28d9" />
            <rect x="12" y="9" width="6" height="19" rx="1.5" fill="#facc15" />
            <rect
                x="20.5"
                y="7"
                width="6"
                height="21"
                rx="1.5"
                fill="#fb7185"
                transform="rotate(14 23.5 28)"
            />
            <rect
                x="2"
                y="28"
                width="28"
                height="2.5"
                rx="1"
                fill="currentColor"
            />
        </svg>
    );
}

export function Logo({ className }: { className?: string }) {
    return (
        <span className={cn('inline-flex items-center gap-2.5', className)}>
            <LogoMark />
            <span className="font-display text-[1.05rem] leading-none font-semibold tracking-tight">
                Gerenciador
                <span className="block text-[0.8rem] font-normal text-muted-foreground">
                    de Livros
                </span>
            </span>
        </span>
    );
}
