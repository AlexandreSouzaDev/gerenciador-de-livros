/**
 * fetch para os endpoints JSON do próprio app (sugestões, CEP, ISBN).
 * Envia os cabeçalhos que o Laravel usa para responder em JSON.
 */
export class HttpError extends Error {
    constructor(
        public readonly status: number,
        message: string,
        public readonly body: Record<string, unknown> = {},
    ) {
        super(message);
        this.name = 'HttpError';
    }
}

export async function getJson<T>(
    url: string,
    init: { signal?: AbortSignal } = {},
): Promise<T> {
    const response = await fetch(url, {
        credentials: 'same-origin',
        headers: {
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        signal: init.signal,
    });

    const body = (await response.json().catch(() => ({}))) as Record<
        string,
        unknown
    >;

    if (!response.ok) {
        const message =
            typeof body.message === 'string'
                ? body.message
                : response.status === 429
                  ? 'Muitas tentativas. Aguarde um minuto.'
                  : 'Não foi possível completar a busca.';

        throw new HttpError(response.status, message, body);
    }

    return body as T;
}

export function isAbortError(error: unknown): boolean {
    return error instanceof DOMException && error.name === 'AbortError';
}
