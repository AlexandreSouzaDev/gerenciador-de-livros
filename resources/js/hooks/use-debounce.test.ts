import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useDebounce } from './use-debounce';

describe('useDebounce', () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('emits the latest value only after the delay', async () => {
        const { result, rerender } = renderHook(
            ({ value }) => useDebounce(value, 300),
            {
                initialProps: { value: 'a' },
            },
        );

        rerender({ value: 'ab' });
        rerender({ value: 'abc' });
        expect(result.current).toBe('a');

        await act(async () => {
            vi.advanceTimersByTime(299);
        });
        expect(result.current).toBe('a');

        await act(async () => {
            vi.advanceTimersByTime(1);
        });
        expect(result.current).toBe('abc');
    });
});
