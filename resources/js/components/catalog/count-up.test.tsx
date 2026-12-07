import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CountUp } from './count-up';

vi.mock('@/hooks/use-reduced-motion', () => ({ useReducedMotion: () => true }));

describe('CountUp', () => {
    it('shows the final value with reduced motion', () => {
        const { container } = render(<CountUp to={1234} />);

        expect(
            container.querySelector('[aria-hidden="true"]'),
        ).toHaveTextContent('1.234');
        expect(screen.getAllByText('1.234')).toHaveLength(2);
    });
});
