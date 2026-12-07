import { createInertiaApp } from '@inertiajs/react';
import { Celebration } from '@/components/celebration';
import { RouteFocus } from '@/components/layout/route-focus';
import { CommandPalette } from '@/components/search/command-palette';
import { ShelfDrawer } from '@/components/shelf/shelf-drawer';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import PublicLayout from '@/layouts/public-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Gerenciador de Livros';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            case name === 'dashboard' || name.endsWith('/form'):
                return AppLayout;
            default:
                return PublicLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <CommandPalette />
                <ShelfDrawer />
                <Celebration />
                <RouteFocus />
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#6d28d9',
    },
});

// This will set light / dark mode on load...
initializeTheme();
