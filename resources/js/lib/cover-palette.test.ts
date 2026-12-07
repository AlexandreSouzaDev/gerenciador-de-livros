import { describe, expect, it } from 'vitest';
import { coverPalette } from './cover-palette';

describe('coverPalette', () => {
    it('is deterministic for the same title', () => {
        expect(coverPalette('Dom Casmurro')).toEqual(
            coverPalette('Dom Casmurro'),
        );
    });

    it('varies between titles', () => {
        const titles = [
            'Dom Casmurro',
            'Vidas Secas',
            'Iracema',
            'O Cortiço',
            'Macunaíma',
            'Senhora',
        ];
        const backgrounds = new Set(titles.map((t) => coverPalette(t).from));

        expect(backgrounds.size).toBeGreaterThan(2);
    });

    it('uses an accent different from the background', () => {
        for (const title of [
            'Iracema',
            'Senhora',
            'O Guarani',
            'Lucíola',
            'Diva',
        ]) {
            const palette = coverPalette(title);
            expect(palette.accent).toMatch(/^#[0-9a-f]{6}$/);
            expect(palette.accent).not.toBe(palette.from);
        }
    });

    it('always returns readable text color for the background', () => {
        for (const title of [
            'A',
            'Bb',
            'Ccc',
            'Dddd',
            'Eeeee',
            'Ffffff',
            'Ggggggg',
        ]) {
            expect(['#1e1b4b', '#ffffff']).toContain(coverPalette(title).text);
        }
    });
});
