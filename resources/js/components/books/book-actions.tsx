import { Bookmark, BookmarkCheck, Share2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { useShelf } from '@/hooks/use-shelf';
import type { ShelfItem } from '@/types';

/** Salvar na estante + compartilhar (Web Share API com cópia de link como plano B). */
export function BookActions({ item }: { item: ShelfItem }) {
    const shelf = useShelf();
    const saved = shelf.has(item.id);

    const share = async () => {
        const url = window.location.href;

        if (navigator.share) {
            try {
                await navigator.share({
                    title: item.title,
                    text: `${item.title}, de ${item.author}`,
                    url,
                });
            } catch {
                // Compartilhamento cancelado pela pessoa: nada a fazer.
            }

            return;
        }

        try {
            await navigator.clipboard.writeText(url);
            toast.success('Link copiado.');
        } catch {
            toast.error(
                'Não foi possível copiar o link. Copie pela barra de endereço.',
            );
        }
    };

    return (
        <>
            <Button
                type="button"
                variant="outline"
                size="lg"
                className="rounded-full"
                aria-pressed={saved}
                onClick={() => {
                    shelf.toggle(item);
                    toast.success(
                        saved
                            ? 'Removido da sua estante.'
                            : 'Guardado na sua estante.',
                    );
                }}
            >
                {saved ? (
                    <BookmarkCheck className="text-grape dark:text-primary" />
                ) : (
                    <Bookmark />
                )}
                {saved ? 'Na sua estante' : 'Guardar na estante'}
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="lg"
                className="rounded-full"
                onClick={share}
            >
                <Share2 />
                Compartilhar
            </Button>
        </>
    );
}
