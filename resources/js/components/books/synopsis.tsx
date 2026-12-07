import { useId, useState } from 'react';
import { cn } from '@/lib/utils';

const LIMIT = 560;

/** Sinopse com "Ler mais" quando o texto é longo. */
export function Synopsis({ text }: { text: string | null }) {
    const [expanded, setExpanded] = useState(false);
    const id = useId();

    if (!text) {
        return (
            <p className="text-muted-foreground">
                Esta edição ainda não tem sinopse.
            </p>
        );
    }

    const long = text.length > LIMIT;

    return (
        <div>
            <div
                id={id}
                className={cn(
                    'max-w-[68ch] space-y-4 text-[1.05rem] leading-relaxed whitespace-pre-line',
                    long && !expanded && 'line-clamp-6',
                )}
            >
                {text}
            </div>
            {long && (
                <button
                    type="button"
                    aria-expanded={expanded}
                    aria-controls={id}
                    onClick={() => setExpanded((value) => !value)}
                    className="mt-3 font-semibold text-grape underline-offset-4 hover:underline dark:text-primary"
                >
                    {expanded ? 'Mostrar menos' : 'Ler mais'}
                </button>
            )}
        </div>
    );
}
