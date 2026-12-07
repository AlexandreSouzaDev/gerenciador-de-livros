import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { initializeTheme, useAppearance } from './use-appearance';

describe('useAppearance', () => {
    it('keeps working when the browser blocks localStorage', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new DOMException('blocked', 'SecurityError');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new DOMException('blocked', 'SecurityError');
        });

        expect(() => initializeTheme()).not.toThrow();

        const { result } = renderHook(() => useAppearance());
        act(() => result.current.updateAppearance('dark'));

        expect(document.documentElement.classList.contains('dark')).toBe(true);
    });

    it('persists the chosen theme when storage is available', () => {
        const { result } = renderHook(() => useAppearance());

        act(() => result.current.updateAppearance('dark'));

        expect(localStorage.getItem('appearance')).toBe('dark');
    });
});
