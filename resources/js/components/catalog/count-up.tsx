import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const format = (value: number) => value.toLocaleString('pt-BR');

/**
 * Conta de 0 até `to` quando entra na tela. Leitores de tela e quem pediu
 * menos movimento recebem o número final direto.
 */
export function CountUp({
    to,
    duration = 900,
}: {
    to: number;
    duration?: number;
}) {
    const reducedMotion = useReducedMotion();
    const skip = reducedMotion || typeof IntersectionObserver === 'undefined';
    const [value, setValue] = useState(skip ? to : 0);
    const element = useRef<HTMLSpanElement>(null);

    useEffect(() => {
        if (skip) {
            setValue(to);

            return;
        }

        let frame = 0;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry?.isIntersecting) {
                return;
            }

            observer.disconnect();
            const start = performance.now();

            const tick = (now: number) => {
                const progress = Math.min((now - start) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                setValue(Math.round(to * eased));

                if (progress < 1) {
                    frame = requestAnimationFrame(tick);
                }
            };

            frame = requestAnimationFrame(tick);
        });

        if (element.current) {
            observer.observe(element.current);
        }

        return () => {
            observer.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [to, duration, skip]);

    return (
        <span ref={element} className="tabular-nums">
            <span aria-hidden="true">{format(value)}</span>
            <span className="sr-only">{format(to)}</span>
        </span>
    );
}
