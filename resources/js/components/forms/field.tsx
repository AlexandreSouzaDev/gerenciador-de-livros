import type { ReactNode, TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type FieldProps = {
    id: string;
    label: string;
    error?: string;
    hint?: ReactNode;
    className?: string;
    children: ReactNode;
};

/** Rótulo + controle + dica + erro, com ids ligados para leitores de tela. */
export function Field({
    id,
    label,
    error,
    hint,
    className,
    children,
}: FieldProps) {
    return (
        <div className={className}>
            <label htmlFor={id} className="text-sm font-semibold">
                {label}
            </label>
            <div className="mt-1.5">{children}</div>
            {hint && !error && (
                <p
                    id={`${id}-hint`}
                    className="mt-1.5 text-sm text-muted-foreground"
                >
                    {hint}
                </p>
            )}
            {error && (
                <p
                    id={`${id}-error`}
                    className="mt-1.5 text-sm text-destructive"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

export function describedBy(
    id: string,
    error?: string,
    hint?: unknown,
): string | undefined {
    return error ? `${id}-error` : hint ? `${id}-hint` : undefined;
}

export const controlClass =
    'h-11 w-full rounded-lg border border-input bg-card px-3 text-base shadow-xs outline-none transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 aria-invalid:border-destructive';

export function Textarea({
    className,
    ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return (
        <textarea
            {...props}
            className={cn(
                controlClass,
                'h-auto min-h-36 py-2.5 leading-relaxed',
                className,
            )}
        />
    );
}
