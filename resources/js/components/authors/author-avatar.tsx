import { useState } from 'react';
import { useInitials } from '@/hooks/use-initials';
import { coverPalette } from '@/lib/cover-palette';
import { cn } from '@/lib/utils';

/** Foto do autor ou, sem foto, as iniciais na cor derivada do nome. */
export function AuthorAvatar({
    name,
    photoUrl,
    className,
}: {
    name: string;
    photoUrl: string | null;
    className?: string;
}) {
    const [failed, setFailed] = useState(false);
    const getInitials = useInitials();
    const palette = coverPalette(name);

    if (photoUrl && !failed) {
        return (
            <img
                src={photoUrl}
                alt=""
                loading="lazy"
                onError={() => setFailed(true)}
                className={cn(
                    'aspect-square rounded-full object-cover',
                    className,
                )}
            />
        );
    }

    return (
        <span
            aria-hidden="true"
            style={{ backgroundColor: palette.from, color: palette.text }}
            className={cn(
                'grid aspect-square place-items-center rounded-full font-display font-semibold',
                className,
            )}
        >
            {getInitials(name)}
        </span>
    );
}
