import { Link } from '@inertiajs/react';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BookCover } from '@/components/books/book-cover';
import { Button } from '@/components/ui/button';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { useShelf } from '@/hooks/use-shelf';
import { OPEN_SHELF } from '@/lib/events';
import { index as booksIndex, show as showBook } from '@/routes/books';

/** "Minha estante": livros salvos no navegador, abertos pelo ícone do cabeçalho. */
export function ShelfDrawer() {
    const [open, setOpen] = useState(false);
    const shelf = useShelf();

    useEffect(() => {
        const onOpen = () => setOpen(true);
        window.addEventListener(OPEN_SHELF, onOpen);

        return () => window.removeEventListener(OPEN_SHELF, onOpen);
    }, []);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent side="right" className="w-full sm:max-w-md">
                <SheetHeader>
                    <SheetTitle className="font-display text-2xl">
                        Minha estante
                    </SheetTitle>
                    <SheetDescription>
                        Livros que você guardou neste navegador. Não precisa de
                        conta.
                    </SheetDescription>
                </SheetHeader>

                {shelf.items.length === 0 ? (
                    <div className="mx-4 rounded-2xl bg-sun-soft p-6 text-ink">
                        <p className="font-display text-lg font-semibold">
                            Sua estante está vazia.
                        </p>
                        <p className="mt-2 text-sm">
                            Toque no marcador de qualquer livro do catálogo para
                            guardá-lo aqui.
                        </p>
                        <Button
                            asChild
                            variant="ink"
                            className="mt-4 rounded-full"
                        >
                            <Link
                                href={booksIndex.url()}
                                onClick={() => setOpen(false)}
                            >
                                Explorar o catálogo
                            </Link>
                        </Button>
                    </div>
                ) : (
                    <>
                        <ul className="flex-1 space-y-3 overflow-y-auto px-4">
                            {shelf.items.map((item) => (
                                <li
                                    key={item.id}
                                    className="flex items-center gap-3"
                                >
                                    <Link
                                        href={showBook.url(item.id)}
                                        onClick={() => setOpen(false)}
                                        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg p-1 hover:bg-muted"
                                    >
                                        <BookCover
                                            decorative
                                            title={item.title}
                                            coverUrl={item.cover_url}
                                            className="w-12 shrink-0"
                                        />
                                        <span className="min-w-0">
                                            <span className="block truncate font-medium">
                                                {item.title}
                                            </span>
                                            <span className="block truncate text-sm text-muted-foreground">
                                                {item.author}
                                            </span>
                                        </span>
                                    </Link>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="rounded-full"
                                        aria-label={`Remover ${item.title} da estante`}
                                        onClick={() => shelf.toggle(item)}
                                    >
                                        <X />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                        <div className="border-t border-border p-4">
                            <Button
                                variant="outline"
                                className="w-full rounded-full"
                                onClick={shelf.clear}
                            >
                                Esvaziar estante
                            </Button>
                        </div>
                    </>
                )}
            </SheetContent>
        </Sheet>
    );
}
