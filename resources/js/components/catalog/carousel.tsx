import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Children, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { useReducedMotion } from '@/hooks/use-reduced-motion';
import { cn } from '@/lib/utils';

type CarouselProps = {
    /** Nome acessível da região (lido por leitores de tela). */
    label: string;
    children: ReactNode;
    /** Largura de cada item, em classes Tailwind. */
    itemClassName?: string;
    className?: string;
};

/**
 * Carrossel com rolagem nativa (scroll-snap): funciona com toque, trackpad,
 * teclado (a faixa recebe foco e responde às setas) e com os botões.
 */
export function Carousel({
    label,
    children,
    itemClassName,
    className,
}: CarouselProps) {
    const track = useRef<HTMLUListElement>(null);
    const reducedMotion = useReducedMotion();
    const [edges, setEdges] = useState({ start: true, end: false });

    const update = useCallback(() => {
        const element = track.current;

        if (!element) {
            return;
        }

        setEdges({
            start: element.scrollLeft <= 4,
            end:
                element.scrollLeft + element.clientWidth >=
                element.scrollWidth - 4,
        });
    }, []);

    useEffect(() => {
        update();
        const element = track.current;
        element?.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);

        return () => {
            element?.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, [update]);

    const scroll = (direction: 1 | -1) => {
        const element = track.current;

        element?.scrollBy({
            left: direction * element.clientWidth * 0.85,
            behavior: reducedMotion ? 'auto' : 'smooth',
        });
    };

    return (
        <section
            aria-label={label}
            aria-roledescription="carrossel"
            className={cn('relative', className)}
        >
            <div className="absolute -top-14 right-0 hidden gap-2 sm:flex">
                <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full"
                    onClick={() => scroll(-1)}
                    disabled={edges.start}
                    aria-label="Anterior"
                >
                    <ChevronLeft />
                </Button>
                <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full"
                    onClick={() => scroll(1)}
                    disabled={edges.end}
                    aria-label="Próximo"
                >
                    <ChevronRight />
                </Button>
            </div>
            <ul
                ref={track}
                tabIndex={0}
                className="-mx-4 flex snap-x snap-mandatory scroll-px-4 scrollbar-none gap-5 overflow-x-auto px-4 pt-2 pb-6 outline-offset-4 sm:mx-0 sm:scroll-px-0 sm:px-0"
            >
                {Children.map(children, (child) => (
                    <li
                        className={cn(
                            'w-36 shrink-0 snap-start sm:w-44',
                            itemClassName,
                        )}
                    >
                        {child}
                    </li>
                ))}
            </ul>
        </section>
    );
}
