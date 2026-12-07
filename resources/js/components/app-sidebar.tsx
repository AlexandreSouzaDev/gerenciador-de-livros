import { Link } from '@inertiajs/react';
import { BookPlus, Github, LayoutGrid, Library, UserPlus } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { create as createAuthor } from '@/routes/authors';
import { create as createBook, index as booksIndex } from '@/routes/books';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Meu painel',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'Publicar livro',
        href: createBook(),
        icon: BookPlus,
    },
    {
        title: 'Cadastrar autor',
        href: createAuthor(),
        icon: UserPlus,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Ver o catálogo',
        href: booksIndex(),
        icon: Library,
    },
    {
        title: 'Código no GitHub',
        href: 'https://github.com/AlexandreSouzaDev/gerenciador-de-livros',
        icon: Github,
    },
];

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
