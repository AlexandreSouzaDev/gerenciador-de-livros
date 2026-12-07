/**
 * Espelho dos API Resources do Laravel (app/Http/Resources/*).
 * Se um Resource mudar, este arquivo muda junto.
 */

export type Can = {
    update: boolean;
    delete: boolean;
};

export type CategoryColor = 'grape' | 'sun' | 'coral' | 'mint';

export type CategoryGroup = 'literatura' | 'tecnicos' | 'outros';

export type CategoryGroups = Record<CategoryGroup, string>;

export type Category = {
    id: number;
    name: string;
    slug: string;
    group: CategoryGroup;
    color: CategoryColor;
    books_count?: number;
};

export type Book = {
    id: number;
    title: string;
    author?: { id: number; name: string };
    category?: Category;
    publisher: string;
    publication_year: number;
    pages: number;
    isbn: string;
    isbn_formatted: string;
    synopsis: string | null;
    cover_url: string | null;
    has_pdf: boolean;
    download_url: string | null;
    google_volume_id: string | null;
    created_at: string | null;
    can: Can;
};

export type Author = {
    id: number;
    name: string;
    bio: string | null;
    photo_url: string | null;
    cep: string | null;
    street: string | null;
    city: string | null;
    state: string | null;
    country: string;
    books_count?: number;
    can: Can;
};

export type ExternalBook = {
    volume_id: string;
    title: string;
    authors: string[];
    author: string;
    publisher: string | null;
    published_year: number | null;
    page_count: number | null;
    isbn: string | null;
    isbn_formatted: string | null;
    description: string | null;
    thumbnail_url: string | null;
    categories: string[];
};

export type IsbnLookupResult = ExternalBook & {
    category_id: number;
    category_slug: string;
};

export type Suggestion = {
    id: number;
    title: string;
    author: string;
    cover_url: string | null;
    url: string;
};

export type Address = {
    cep: string;
    street: string;
    neighborhood: string;
    city: string;
    state: string;
};

export type PaginationLink = {
    url: string | null;
    label: string;
    active: boolean;
};

export type Paginated<T> = {
    data: T[];
    links: {
        first: string | null;
        last: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        current_page: number;
        from: number | null;
        last_page: number;
        per_page: number;
        to: number | null;
        total: number;
        path: string;
        links: PaginationLink[];
    };
};

/** Item salvo na "Minha estante" (localStorage, sem conta). */
export type ShelfItem = {
    id: number;
    title: string;
    author: string;
    cover_url: string | null;
};
