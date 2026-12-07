/**
 * Demonstração estática para o GitHub Pages: as telas reais do app
 * (resources/js) com dados de exemplo e o Inertia simulado no navegador.
 * Não roda PHP: as rotas do Wayfinder precisam ter sido geradas antes
 * (php artisan wayfinder:generate --with-form).
 */
import path from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const root = import.meta.dirname;

export default defineConfig({
    root,
    base: './',
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: [
            {
                find: '@inertiajs/react',
                replacement: path.join(root, 'src/inertia-mock.tsx'),
            },
            { find: '@', replacement: path.resolve(root, '../resources/js') },
        ],
    },
    build: {
        outDir: path.join(root, 'dist'),
        emptyOutDir: true,
        chunkSizeWarningLimit: 2000,
    },
});
