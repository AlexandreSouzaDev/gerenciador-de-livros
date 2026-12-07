/**
 * Eventos de janela que ligam gatilhos espalhados pela interface (cabeçalho,
 * atalhos, botões) aos componentes globais montados uma vez no layout.
 */
export const OPEN_SEARCH = 'gl:open-search';
export const OPEN_SHELF = 'gl:open-shelf';

export function openSearch(): void {
    window.dispatchEvent(new CustomEvent(OPEN_SEARCH));
}

export function openShelf(): void {
    window.dispatchEvent(new CustomEvent(OPEN_SHELF));
}
