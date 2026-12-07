import { useRef, useState } from 'react';
import type { CSSProperties, PointerEvent } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { coverPalette } from '@/lib/cover-palette';
import { cn } from '@/lib/utils';

type BookCoverProps = {
    title: string;
    author?: string | null;
    coverUrl: string | null;
    /** Inclina a capa seguindo o mouse (só com ponteiro fino e sem redução de movimento). */
    tilt?: boolean;
    eager?: boolean;
    /** Use quando o título já aparece ao lado (cards, listas): evita leitura duplicada. */
    decorative?: boolean;
    className?: string;
};

const SHADOW =
    'shadow-[inset_5px_0_0_rgba(0,0,0,0.10),inset_6px_0_0_rgba(255,255,255,0.18),0_10px_24px_-12px_rgba(30,27,75,0.45)]';

export function BookCover({
    title,
    author,
    coverUrl,
    tilt = false,
    eager = false,
    decorative = false,
    className,
}: BookCoverProps) {
    const [failed, setFailed] = useState(false);
    const [transform, setTransform] = useState<string | undefined>();
    const frame = useRef<HTMLDivElement>(null);
    const reducedMotion = useReducedMotion();
    const canTilt = tilt && !reducedMotion;

    const handleMove = (event: PointerEvent<HTMLDivElement>) => {
        if (!canTilt || event.pointerType !== 'mouse' || !frame.current) {
            return;
        }

        const rect = frame.current.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;

        setTransform(
            `perspective(900px) rotateY(${(x * 14).toFixed(2)}deg) rotateX(${(-y * 10).toFixed(2)}deg)`,
        );
    };

    const showImage = coverUrl !== null && coverUrl !== '' && !failed;
    const label = `Capa de ${title}`;

    return (
        <div
            ref={frame}
            onPointerMove={canTilt ? handleMove : undefined}
            onPointerLeave={canTilt ? () => setTransform(undefined) : undefined}
            style={{ transform }}
            aria-hidden={decorative ? true : undefined}
            className={cn(
                'relative aspect-[2/3] w-full overflow-hidden rounded-[var(--radius-book)] bg-muted transition-transform duration-200 ease-out',
                SHADOW,
                className,
            )}
        >
            {showImage ? (
                <img
                    src={coverUrl}
                    alt={decorative ? '' : label}
                    loading={eager ? 'eager' : 'lazy'}
                    decoding="async"
                    onError={() => setFailed(true)}
                    className="size-full object-cover"
                />
            ) : (
                <GeneratedCover
                    title={title}
                    author={author ?? null}
                    label={label}
                />
            )}
        </div>
    );
}

function GeneratedCover({
    title,
    author,
    label,
}: {
    title: string;
    author: string | null;
    label: string;
}) {
    const palette = coverPalette(title);

    const style: CSSProperties = {
        backgroundImage: `linear-gradient(165deg, ${palette.from} 30%, ${palette.to})`,
        color: palette.text,
    };
    const accent: CSSProperties = { backgroundColor: palette.accent };

    return (
        <div
            role={label ? 'img' : undefined}
            aria-label={label ?? undefined}
            style={style}
            className="[container-type:inline-size] relative flex size-full flex-col overflow-hidden p-[10%]"
        >
            {palette.pattern === 'band' && (
                <span
                    aria-hidden="true"
                    style={accent}
                    className="absolute inset-x-0 top-[62%] h-[11%]"
                />
            )}
            {palette.pattern === 'frame' && (
                <span
                    aria-hidden="true"
                    style={{ borderColor: palette.accent }}
                    className="absolute inset-[5%] rounded-[2px] border-[3px]"
                />
            )}
            {palette.pattern === 'stripes' && (
                <>
                    <span
                        aria-hidden="true"
                        style={accent}
                        className="absolute inset-y-0 right-[14%] w-[7%]"
                    />
                    <span
                        aria-hidden="true"
                        style={accent}
                        className="absolute inset-y-0 right-[26%] w-[3%] opacity-70"
                    />
                </>
            )}
            {palette.pattern === 'sun' && (
                <span
                    aria-hidden="true"
                    style={accent}
                    className="absolute top-[40%] -right-[24%] aspect-square w-[64%] rounded-full"
                />
            )}
            <span
                className={cn(
                    'relative line-clamp-4 font-display text-[clamp(0.85rem,11cqw,1.7rem)] leading-[1.02] font-bold tracking-tight [overflow-wrap:anywhere]',
                    (palette.pattern === 'stripes' ||
                        palette.pattern === 'sun') &&
                        'pr-[30%]',
                )}
            >
                {title}
            </span>
            {author && (
                <span
                    className={cn(
                        'relative mt-auto line-clamp-2 text-[clamp(0.6rem,6cqw,0.9rem)] font-semibold',
                        palette.pattern === 'stripes' && 'pr-[34%]',
                    )}
                >
                    {author}
                </span>
            )}
        </div>
    );
}
