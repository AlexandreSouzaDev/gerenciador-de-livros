import { router } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

function focusHeading(): void {
    const target =
        document.querySelector<HTMLElement>('main h1') ??
        document.querySelector<HTMLElement>('main');

    if (!target) {
        return;
    }

    if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
    }

    target.focus({ preventScroll: true });
}

/**
 * Navegação sem recarregar a página não avisa o leitor de tela. Quando o
 * caminho muda, o foco vai para o título da nova página. Mudanças só de
 * query string (filtros, "carregar mais") mantêm o foco onde estava.
 */
export function RouteFocus() {
    const previous = useRef<string | null>(null);

    useEffect(() => {
        return router.on('navigate', (event) => {
            const url = (
                event as unknown as { detail: { page: { url: string } } }
            ).detail.page.url;
            const path = new URL(url, window.location.origin).pathname;
            const changed =
                previous.current !== null && previous.current !== path;
            previous.current = path;

            if (changed) {
                focusHeading();
                window.requestAnimationFrame(focusHeading);
            }
        });
    }, []);

    return null;
}
