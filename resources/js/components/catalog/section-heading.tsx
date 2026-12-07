import { Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

type SectionHeadingProps = {
    id?: string;
    title: string;
    description?: ReactNode;
    action?: { label: string; href: string };
    className?: string;
};

export function SectionHeading({
    id,
    title,
    description,
    action,
    className,
}: SectionHeadingProps) {
    return (
        <div
            className={cn(
                'mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2',
                className,
            )}
        >
            <div className="max-w-2xl">
                <h2
                    id={id}
                    className="text-2xl font-semibold tracking-tight sm:text-3xl"
                >
                    {title}
                </h2>
                {description && (
                    <p className="mt-1.5 text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {action && (
                <Link
                    href={action.href}
                    className="text-sm font-semibold text-grape underline-offset-4 hover:underline sm:mr-24 dark:text-primary"
                >
                    {action.label}
                </Link>
            )}
        </div>
    );
}
