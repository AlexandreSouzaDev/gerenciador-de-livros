import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Carousel } from './carousel';

describe('Carousel', () => {
    it('labels the region and disables previous button at start', () => {
        render(
            <Carousel label="Destaques">
                <div>1</div>
                <div>2</div>
            </Carousel>,
        );

        expect(
            screen.getByRole('region', { name: 'Destaques' }),
        ).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
        expect(
            screen.getByRole('button', { name: 'Próximo' }),
        ).toBeInTheDocument();
    });
});
