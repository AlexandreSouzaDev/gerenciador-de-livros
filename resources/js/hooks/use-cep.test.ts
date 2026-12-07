import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useCep } from './use-cep';

function mockFetch(status: number, body: unknown) {
    return vi
        .spyOn(window, 'fetch')
        .mockResolvedValue(new Response(JSON.stringify(body), { status }));
}

describe('useCep', () => {
    it('returns the address when found', async () => {
        const fetchSpy = mockFetch(200, {
            cep: '29010000',
            street: 'Av. Jerônimo Monteiro',
            neighborhood: 'Centro',
            city: 'Vitória',
            state: 'ES',
        });
        const { result } = renderHook(() => useCep());

        let address: unknown;
        await act(async () => {
            address = await result.current.lookup('29010-000');
        });

        expect(address).toMatchObject({ city: 'Vitória', state: 'ES' });
        expect(result.current.status).toBe('found');
        expect(fetchSpy.mock.calls[0][0] as string).toContain('29010000');
    });

    it('returns not_found on 404', async () => {
        mockFetch(404, { message: 'CEP não encontrado.' });
        const { result } = renderHook(() => useCep());

        let address: unknown = 'x';
        await act(async () => {
            address = await result.current.lookup('00000000');
        });

        expect(address).toBeNull();
        expect(result.current.status).toBe('not_found');
    });

    it('does not call the API for incomplete CEPs', async () => {
        const fetchSpy = mockFetch(200, {});
        const { result } = renderHook(() => useCep());

        await act(async () => {
            await result.current.lookup('2901');
        });

        expect(fetchSpy).not.toHaveBeenCalled();
        expect(result.current.status).toBe('idle');
    });

    it('reports errors when the service is down', async () => {
        mockFetch(503, { message: 'Serviço de CEP indisponível.' });
        const { result } = renderHook(() => useCep());

        await act(async () => {
            await result.current.lookup('29010000');
        });

        expect(result.current.status).toBe('error');
        expect(result.current.message).toBe('Serviço de CEP indisponível.');
    });
});
