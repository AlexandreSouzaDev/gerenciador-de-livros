import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { inertiaMock } from '@/test/inertia';
import PublicLayout from './public-layout';

vi.mock('@inertiajs/react', () => inertiaMock());

describe('PublicLayout', () => {
    it('renders skip link and main landmark', async () => {
        render(
            <PublicLayout>
                <p>conteúdo</p>
            </PublicLayout>,
        );

        const skip = screen.getByRole('link', {
            name: 'Pular para o conteúdo',
        });
        expect(skip).toHaveAttribute('href', '#conteudo');
        expect(screen.getByRole('main')).toHaveAttribute('id', 'conteudo');
        expect(screen.getByRole('main')).toHaveTextContent('conteúdo');

        await userEvent.tab();
        expect(skip).toHaveFocus();
    });

    it('shows sign in link for guests', () => {
        render(<PublicLayout>x</PublicLayout>);

        expect(
            screen.getByRole('link', { name: 'Entrar' }),
        ).toBeInTheDocument();
        expect(
            screen.getByRole('navigation', { name: 'Principal' }),
        ).toBeInTheDocument();
    });
});
