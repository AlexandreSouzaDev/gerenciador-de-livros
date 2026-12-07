import { Plus } from 'lucide-react';
import { useId, useState } from 'react';
import { cn } from '@/lib/utils';

export type FaqItem = { question: string; answer: string };

/** Perguntas frequentes em acordeão acessível (botão com aria-expanded). */
export function Faq({ items }: { items: FaqItem[] }) {
    const [open, setOpen] = useState<number | null>(0);
    const baseId = useId();

    return (
        <ul className="divide-y divide-border border-y border-border">
            {items.map((item, index) => {
                const isOpen = open === index;
                const panelId = `${baseId}-${index}`;

                return (
                    <li key={item.question}>
                        <h3>
                            <button
                                type="button"
                                aria-expanded={isOpen}
                                aria-controls={panelId}
                                onClick={() => setOpen(isOpen ? null : index)}
                                className="flex w-full items-center gap-4 py-5 text-left font-display text-lg font-semibold"
                            >
                                <span className="flex-1">{item.question}</span>
                                <Plus
                                    aria-hidden="true"
                                    className={cn(
                                        'size-5 shrink-0 transition-transform duration-200',
                                        isOpen && 'rotate-45',
                                    )}
                                />
                            </button>
                        </h3>
                        <div
                            id={panelId}
                            hidden={!isOpen}
                            className="max-w-[68ch] pb-6 leading-relaxed text-muted-foreground"
                        >
                            {item.answer}
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
