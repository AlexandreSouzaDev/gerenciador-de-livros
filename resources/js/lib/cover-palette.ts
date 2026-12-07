/**
 * Capa gerada para livros sem imagem: cor e padrão derivados do título,
 * sempre os mesmos para o mesmo livro. Texto tinta ou branco conforme o
 * fundo, para manter contraste AA.
 */
export type CoverPalette = {
    from: string;
    to: string;
    text: string;
    /** Cor do elemento gráfico da capa (faixa, moldura, sol). */
    accent: string;
    pattern: 'band' | 'frame' | 'stripes' | 'sun';
};

const INK = '#1e1b4b';
const WHITE = '#ffffff';

const SWATCHES: Array<Omit<CoverPalette, 'pattern'>> = [
    { from: '#6d28d9', to: '#5b21b6', text: WHITE, accent: '#facc15' },
    { from: '#facc15', to: '#fbbf24', text: INK, accent: '#6d28d9' },
    { from: '#fb7185', to: '#f9a8b4', text: INK, accent: '#1e1b4b' },
    { from: '#2dd4bf', to: '#5eead4', text: INK, accent: '#fb7185' },
    { from: '#1e1b4b', to: '#2e2a6b', text: WHITE, accent: '#2dd4bf' },
    { from: '#fbf8f3', to: '#efe8dc', text: INK, accent: '#fb7185' },
];

const PATTERNS: CoverPalette['pattern'][] = ['band', 'frame', 'stripes', 'sun'];

function hash(text: string): number {
    let value = 5381;

    for (let i = 0; i < text.length; i++) {
        value = ((value << 5) + value + text.charCodeAt(i)) >>> 0;
    }

    return value;
}

export function coverPalette(title: string): CoverPalette {
    const value = hash(title.trim().toLowerCase());
    const swatch = SWATCHES[value % SWATCHES.length];

    return {
        ...swatch,
        pattern:
            PATTERNS[Math.floor(value / SWATCHES.length) % PATTERNS.length],
    };
}
