import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dropzone } from './dropzone';

function file(name: string, type: string, bytes: number) {
    return new File([new Uint8Array(bytes)], name, { type });
}

describe('Dropzone', () => {
    it('accepts a valid file and shows its name', async () => {
        const onFile = vi.fn();
        render(
            <Dropzone
                id="pdf"
                label="PDF do livro"
                kind="pdf"
                accept={['application/pdf']}
                maxBytes={1024}
                onFile={onFile}
            />,
        );

        await userEvent.upload(
            screen.getByLabelText('PDF do livro'),
            file('livro.pdf', 'application/pdf', 100),
        );

        expect(onFile).toHaveBeenCalledWith(
            expect.objectContaining({ name: 'livro.pdf' }),
        );
        expect(screen.getByText('livro.pdf')).toBeInTheDocument();
    });

    it('rejects wrong type and oversized file', async () => {
        const onFile = vi.fn();
        render(
            <Dropzone
                id="capa"
                label="Capa"
                kind="image"
                accept={['image/png']}
                maxBytes={1024}
                onFile={onFile}
            />,
        );
        const input = screen.getByLabelText('Capa');

        fireEvent.change(input, {
            target: { files: [file('x.gif', 'image/gif', 10)] },
        });
        expect(screen.getByRole('alert')).toHaveTextContent(
            'Formato não aceito',
        );

        fireEvent.change(input, {
            target: { files: [file('x.png', 'image/png', 2048)] },
        });
        expect(screen.getByRole('alert')).toHaveTextContent('maior que 1 KB');

        expect(onFile).not.toHaveBeenCalled();
    });

    it('removes the selected file', async () => {
        const onFile = vi.fn();
        render(
            <Dropzone
                id="pdf"
                label="PDF"
                kind="pdf"
                accept={['application/pdf']}
                maxBytes={1024}
                onFile={onFile}
            />,
        );

        await userEvent.upload(
            screen.getByLabelText('PDF'),
            file('a.pdf', 'application/pdf', 10),
        );
        await userEvent.click(
            screen.getByRole('button', { name: 'Remover arquivo' }),
        );

        expect(onFile).toHaveBeenLastCalledWith(null);
        expect(screen.queryByText('a.pdf')).not.toBeInTheDocument();
    });
});
