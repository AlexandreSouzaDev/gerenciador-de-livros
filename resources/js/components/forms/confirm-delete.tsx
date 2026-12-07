import { router } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';

type ConfirmDeleteProps = {
    url: string;
    title: string;
    description: string;
    confirmLabel: string;
};

/** Exclusão com confirmação explícita (nunca com um clique só). */
export function ConfirmDelete({
    url,
    title,
    description,
    confirmLabel,
}: ConfirmDeleteProps) {
    const [processing, setProcessing] = useState(false);
    const [open, setOpen] = useState(false);

    const confirm = () => {
        setProcessing(true);
        router.delete(url, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setOpen(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button
                    type="button"
                    variant="ghost"
                    className="rounded-full text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                    <Trash2 />
                    {confirmLabel}
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogTitle className="font-display text-xl">
                    {title}
                </DialogTitle>
                <DialogDescription>{description}</DialogDescription>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="outline" className="rounded-full">
                            Cancelar
                        </Button>
                    </DialogClose>
                    <Button
                        variant="destructive"
                        className="rounded-full"
                        onClick={confirm}
                        disabled={processing}
                    >
                        {processing ? 'Excluindo…' : confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
