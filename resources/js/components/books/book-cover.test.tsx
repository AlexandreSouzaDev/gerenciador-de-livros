import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BookCover } from './book-cover';

describe('BookCover', () => {
    it('shows the image when there is a cover', () => {
        render(
            <BookCover
                title="Iracema"
                author="José de Alencar"
                coverUrl="/capa.jpg"
            />,
        );

        expect(
            screen.getByRole('img', { name: 'Capa de Iracema' }),
        ).toHaveAttribute('src', '/capa.jpg');
    });

    it('falls back to generated cover on image error', () => {
        render(
            <BookCover
                title="Iracema"
                author="José de Alencar"
                coverUrl="/quebrada.jpg"
            />,
        );

        fireEvent.error(screen.getByRole('img', { name: 'Capa de Iracema' }));

        const generated = screen.getByRole('img', { name: 'Capa de Iracema' });
        expect(generated.tagName).not.toBe('IMG');
        expect(generated).toHaveTextContent('Iracema');
        expect(generated).toHaveTextContent('José de Alencar');
    });

    it('generates a cover when there is no image', () => {
        render(<BookCover title="Sem capa" author={null} coverUrl={null} />);

        expect(
            screen.getByRole('img', { name: 'Capa de Sem capa' }),
        ).toHaveTextContent('Sem capa');
    });

    it('is hidden from assistive tech when decorative', () => {
        const { container } = render(
            <BookCover title="Iracema" coverUrl={null} decorative />,
        );

        expect(screen.queryByRole('img')).not.toBeInTheDocument();
        expect(container.firstChild).toHaveAttribute('aria-hidden', 'true');
    });
});
