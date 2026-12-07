import { useCallback, useRef, useState } from 'react';
import { HttpError, getJson, isAbortError } from '@/lib/http';
import { onlyDigits } from '@/lib/masks';
import { show as cepShow } from '@/routes/cep';
import type { Address } from '@/types';

export type CepStatus = 'idle' | 'loading' | 'found' | 'not_found' | 'error';

/** Consulta o endpoint /cep/{cep} (BrasilAPI no servidor). */
export function useCep() {
    const [status, setStatus] = useState<CepStatus>('idle');
    const [message, setMessage] = useState('');
    const controller = useRef<AbortController | null>(null);

    const lookup = useCallback(async (cep: string): Promise<Address | null> => {
        const digits = onlyDigits(cep);

        if (digits.length !== 8) {
            setStatus('idle');

            return null;
        }

        controller.current?.abort();
        controller.current = new AbortController();
        setStatus('loading');

        try {
            const address = await getJson<Address>(cepShow.url(digits), {
                signal: controller.current.signal,
            });
            setStatus('found');
            setMessage('');

            return address;
        } catch (error) {
            if (isAbortError(error)) {
                return null;
            }

            const notFound = error instanceof HttpError && error.status === 404;
            setStatus(notFound ? 'not_found' : 'error');
            setMessage(
                error instanceof Error
                    ? error.message
                    : 'Não foi possível consultar o CEP.',
            );

            return null;
        }
    }, []);

    return { lookup, status, message };
}
