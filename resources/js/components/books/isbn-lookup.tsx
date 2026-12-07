import { LoaderCircle, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { HttpError, getJson } from '@/lib/http';
import { maskIsbn } from '@/lib/masks';
import { lookup } from '@/routes/books';
import type { IsbnLookupResult } from '@/types';

type IsbnLookupProps = {
    value: string;
    onChange: (value: string) => void;
    onFound: (result: IsbnLookupResult) => void;
    error?: string;
};

type State =
    | { kind: 'idle' }
    | { kind: 'loading' }
    | { kind: 'found'; title: string }
    | { kind: 'message'; text: string; link?: string };

/** Campo de ISBN que preenche o formulário com os dados do Google Books. */
export function IsbnLookup({
    value,
    onChange,
    onFound,
    error,
}: IsbnLookupProps) {
    const [state, setState] = useState<State>({ kind: 'idle' });

    const search = async () => {
        const clean = value.replace(/[^0-9X]/gi, '');

        if (clean.length !== 10 && clean.length !== 13) {
            setState({
                kind: 'message',
                text: 'Digite os 10 ou 13 dígitos do ISBN para buscar.',
            });

            return;
        }

        setState({ kind: 'loading' });

        try {
            const response = await getJson<{ data: IsbnLookupResult }>(
                lookup.url({ query: { isbn: clean } }),
            );
            onFound(response.data);
            setState({ kind: 'found', title: response.data.title });
        } catch (reason) {
            const link =
                reason instanceof HttpError &&
                typeof reason.body.book_url === 'string'
                    ? reason.body.book_url
                    : undefined;
            setState({
                kind: 'message',
                text:
                    reason instanceof Error
                        ? reason.message
                        : 'Não foi possível buscar agora.',
                link,
            });
        }
    };

    return (
        <div>
            <label htmlFor="isbn" className="text-sm font-semibold">
                ISBN
            </label>
            <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
                <Input
                    id="isbn"
                    name="isbn"
                    inputMode="numeric"
                    autoComplete="off"
                    value={value}
                    onChange={(event) => onChange(maskIsbn(event.target.value))}
                    onKeyDown={(event) => {
                        if (event.key === 'Enter') {
                            event.preventDefault();
                            void search();
                        }
                    }}
                    placeholder="978-85-0000-000-0"
                    aria-invalid={error ? true : undefined}
                    aria-describedby="isbn-status"
                    className="h-11 text-base"
                />
                <Button
                    type="button"
                    variant="sun"
                    className="h-11 rounded-full"
                    onClick={search}
                    disabled={state.kind === 'loading'}
                >
                    {state.kind === 'loading' ? (
                        <LoaderCircle className="animate-spin" />
                    ) : (
                        <Sparkles />
                    )}
                    Buscar no Google Books
                </Button>
            </div>
            <div
                id="isbn-status"
                role="status"
                className="mt-2 min-h-5 text-sm"
            >
                {state.kind === 'found' && (
                    <span className="text-foreground">
                        Encontramos <strong>{state.title}</strong>. Preenchemos
                        os campos — revise antes de publicar.
                    </span>
                )}
                {state.kind === 'message' && (
                    <span className="text-muted-foreground">
                        {state.text}{' '}
                        {state.link && (
                            <a
                                href={state.link}
                                className="font-semibold text-grape underline dark:text-primary"
                            >
                                Ver o livro
                            </a>
                        )}
                    </span>
                )}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}
