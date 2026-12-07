import { useId, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type Tab = { id: string; label: ReactNode; panel: ReactNode };

type TabsProps = {
    tabs: Tab[];
    value: string;
    onChange: (id: string) => void;
    label: string;
};

/** Abas ARIA (setas esquerda/direita, Home e End trocam de aba). */
export function Tabs({ tabs, value, onChange, label }: TabsProps) {
    const baseId = useId();
    const refs = useRef<Array<HTMLButtonElement | null>>([]);

    const onKeyDown = (
        event: KeyboardEvent<HTMLButtonElement>,
        index: number,
    ) => {
        const last = tabs.length - 1;
        const next =
            event.key === 'ArrowRight'
                ? index === last
                    ? 0
                    : index + 1
                : event.key === 'ArrowLeft'
                  ? index === 0
                      ? last
                      : index - 1
                  : event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? last
                      : null;

        if (next === null) {
            return;
        }

        event.preventDefault();
        onChange(tabs[next].id);
        refs.current[next]?.focus();
    };

    return (
        <div>
            <div
                role="tablist"
                aria-label={label}
                className="flex gap-1 border-b border-border"
            >
                {tabs.map((tab, index) => {
                    const selected = tab.id === value;

                    return (
                        <button
                            key={tab.id}
                            ref={(element) => {
                                refs.current[index] = element;
                            }}
                            type="button"
                            role="tab"
                            id={`${baseId}-tab-${tab.id}`}
                            aria-selected={selected}
                            aria-controls={`${baseId}-panel-${tab.id}`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => onChange(tab.id)}
                            onKeyDown={(event) => onKeyDown(event, index)}
                            className={cn(
                                '-mb-px border-b-[3px] px-4 py-3 text-sm font-semibold transition-colors',
                                selected
                                    ? 'border-grape text-foreground dark:border-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground',
                            )}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>
            {tabs.map((tab) => (
                <div
                    key={tab.id}
                    role="tabpanel"
                    id={`${baseId}-panel-${tab.id}`}
                    aria-labelledby={`${baseId}-tab-${tab.id}`}
                    hidden={tab.id !== value}
                    className="pt-8"
                >
                    {tab.panel}
                </div>
            ))}
        </div>
    );
}
