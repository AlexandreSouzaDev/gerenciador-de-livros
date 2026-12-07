import { router } from '@inertiajs/react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/use-reduced-motion';

const COLORS = ['#6d28d9', '#facc15', '#fb7185', '#2dd4bf'];

type Piece = {
    id: number;
    x: number;
    drift: number;
    rotate: number;
    delay: number;
    color: string;
    wide: boolean;
};

function makePieces(): Piece[] {
    return Array.from({ length: 36 }, (_, id) => ({
        id,
        x: Math.random() * 100,
        drift: (Math.random() - 0.5) * 30,
        rotate: Math.random() * 540 - 270,
        delay: Math.random() * 0.25,
        color: COLORS[id % COLORS.length],
        wide: id % 3 === 0,
    }));
}

/**
 * Confete discreto (≤ 1,2 s) quando a editora publica o primeiro livro.
 * Disparado pelo flash "celebrate" do servidor; ignorado com movimento reduzido.
 */
export function Celebration() {
    const [pieces, setPieces] = useState<Piece[]>([]);
    const reducedMotion = useReducedMotion();

    useEffect(() => {
        return router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash as
                | Record<string, unknown>
                | undefined;

            if (flash?.celebrate === true && !reducedMotion) {
                setPieces(makePieces());
                window.setTimeout(() => setPieces([]), 1400);
            }
        });
    }, [reducedMotion]);

    if (pieces.length === 0) {
        return null;
    }

    return (
        <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
        >
            {pieces.map((piece) => (
                <motion.span
                    key={piece.id}
                    initial={{
                        y: '-5vh',
                        x: `${piece.x}vw`,
                        rotate: 0,
                        opacity: 1,
                    }}
                    animate={{
                        y: '105vh',
                        x: `${piece.x + piece.drift}vw`,
                        rotate: piece.rotate,
                        opacity: [1, 1, 0],
                    }}
                    transition={{
                        duration: 1.2,
                        delay: piece.delay,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ backgroundColor: piece.color }}
                    className={
                        piece.wide
                            ? 'absolute top-0 left-0 h-2 w-4 rounded-sm'
                            : 'absolute top-0 left-0 size-2.5 rounded-full'
                    }
                />
            ))}
        </div>
    );
}
