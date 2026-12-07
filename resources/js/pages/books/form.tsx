import { Head, Link, useForm } from '@inertiajs/react';
import { Info } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { BookCover } from '@/components/books/book-cover';
import { IsbnLookup } from '@/components/books/isbn-lookup';
import { ConfirmDelete } from '@/components/forms/confirm-delete';
import { Dropzone } from '@/components/forms/dropzone';
import {
    Field,
    Textarea,
    controlClass,
    describedBy,
} from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { maskIsbn } from '@/lib/masks';
import { dashboard } from '@/routes';
import { create as createAuthor } from '@/routes/authors';
import { destroy, external, show, store, update } from '@/routes/books';
import type {
    Book,
    Category,
    CategoryGroup,
    CategoryGroups,
    IsbnLookupResult,
} from '@/types';

type FormProps = {
    book: Book | null;
    authors: Array<{ id: number; name: string }>;
    categories: Category[];
    groups: CategoryGroups;
};

type BookFormData = {
    isbn: string;
    title: string;
    author_id: string;
    category_id: string;
    publisher: string;
    publication_year: string;
    pages: string;
    synopsis: string;
    cover: File | null;
    pdf: File | null;
    external_cover_url: string;
    google_volume_id: string;
    remove_cover: boolean;
    remove_pdf: boolean;
};

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_COVER = 2 * 1024 * 1024;
const MAX_PDF = 20 * 1024 * 1024;

export default function BookForm({
    book,
    authors,
    categories,
    groups,
}: FormProps) {
    const editing = book !== null;
    const [suggestedAuthor, setSuggestedAuthor] = useState<{
        name: string;
        volumeId: string;
    } | null>(null);

    const form = useForm<BookFormData>({
        isbn: book ? maskIsbn(book.isbn) : '',
        title: book?.title ?? '',
        author_id: book?.author
            ? String(book.author.id)
            : authors.length === 1
              ? String(authors[0].id)
              : '',
        category_id: book?.category ? String(book.category.id) : '',
        publisher: book?.publisher ?? '',
        publication_year: book ? String(book.publication_year) : '',
        pages: book ? String(book.pages) : '',
        synopsis: book?.synopsis ?? '',
        cover: null,
        pdf: null,
        external_cover_url: '',
        google_volume_id: book?.google_volume_id ?? '',
        remove_cover: false,
        remove_pdf: false,
    });
    const { data, setData, errors, processing, progress } = form;

    const uploadedCover = useMemo(
        () => (data.cover ? URL.createObjectURL(data.cover) : null),
        [data.cover],
    );
    useEffect(
        () => () => {
            if (uploadedCover) {
                URL.revokeObjectURL(uploadedCover);
            }
        },
        [uploadedCover],
    );

    const previewCover =
        uploadedCover ??
        (data.external_cover_url || null) ??
        (data.remove_cover ? null : (book?.cover_url ?? null));
    const authorName =
        authors.find((author) => String(author.id) === data.author_id)?.name ??
        null;

    const fill = (result: IsbnLookupResult) => {
        const match = authors.find((author) =>
            result.authors.some(
                (name) => name.toLowerCase() === author.name.toLowerCase(),
            ),
        );

        setData((current) => ({
            ...current,
            title: result.title,
            publisher: result.publisher ?? current.publisher,
            publication_year: result.published_year
                ? String(result.published_year)
                : current.publication_year,
            pages: result.page_count
                ? String(result.page_count)
                : current.pages,
            synopsis: result.description ?? current.synopsis,
            category_id: String(result.category_id),
            author_id: match ? String(match.id) : current.author_id,
            external_cover_url: current.cover
                ? ''
                : (result.thumbnail_url ?? ''),
            google_volume_id: result.volume_id,
        }));
        setSuggestedAuthor(
            match || result.authors.length === 0
                ? null
                : { name: result.authors[0], volumeId: result.volume_id },
        );
    };

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (editing) {
            form.transform((values) => ({ ...values, _method: 'put' }));
            form.post(update.url(book.id), { forceFormData: true });
        } else {
            form.post(store.url(), { forceFormData: true });
        }
    };

    const grouped = (Object.keys(groups) as CategoryGroup[]).map((group) => ({
        group,
        label: groups[group],
        items: categories.filter((category) => category.group === group),
    }));

    return (
        <>
            <Head title={editing ? `Editar ${book.title}` : 'Publicar livro'} />

            <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    {editing ? 'Editar livro' : 'Publicar livro'}
                </h1>
                <p className="mt-2 max-w-2xl text-muted-foreground">
                    {editing
                        ? 'Altere os dados e salve. A página do livro é atualizada na hora.'
                        : 'Comece pelo ISBN: buscamos os dados no Google Books e você só revisa.'}
                </p>

                {authors.length === 0 && (
                    <div
                        role="status"
                        className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl bg-sun-soft p-4 text-ink"
                    >
                        <Info className="size-5 shrink-0" aria-hidden="true" />
                        <p className="flex-1">
                            Cadastre um autor antes de publicar o livro.
                        </p>
                        <Button asChild variant="ink" className="rounded-full">
                            <Link href={createAuthor.url()}>
                                Cadastrar autor
                            </Link>
                        </Button>
                    </div>
                )}

                <form
                    onSubmit={submit}
                    className="mt-8 grid gap-10 lg:grid-cols-[1fr_17rem]"
                    noValidate
                >
                    <div className="space-y-6">
                        <IsbnLookup
                            value={data.isbn}
                            onChange={(value) => setData('isbn', value)}
                            onFound={fill}
                            error={errors.isbn}
                        />

                        <Field id="title" label="Título" error={errors.title}>
                            <input
                                id="title"
                                required
                                maxLength={255}
                                value={data.title}
                                onChange={(event) =>
                                    setData('title', event.target.value)
                                }
                                aria-invalid={errors.title ? true : undefined}
                                aria-describedby={describedBy(
                                    'title',
                                    errors.title,
                                )}
                                className={controlClass}
                            />
                        </Field>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <Field
                                id="author_id"
                                label="Autor"
                                error={errors.author_id}
                                hint={
                                    suggestedAuthor ? (
                                        <>
                                            O Google indica “
                                            {suggestedAuthor.name}”, que não
                                            está entre seus autores.{' '}
                                            <Link
                                                href={createAuthor.url()}
                                                className="font-semibold text-grape underline dark:text-primary"
                                            >
                                                Cadastrar
                                            </Link>{' '}
                                            ou{' '}
                                            <Link
                                                href={external.url(
                                                    suggestedAuthor.volumeId,
                                                )}
                                                className="font-semibold text-grape underline dark:text-primary"
                                            >
                                                importar o livro com o autor
                                            </Link>
                                            .
                                        </>
                                    ) : undefined
                                }
                            >
                                <select
                                    id="author_id"
                                    required
                                    value={data.author_id}
                                    onChange={(event) =>
                                        setData('author_id', event.target.value)
                                    }
                                    aria-invalid={
                                        errors.author_id ? true : undefined
                                    }
                                    aria-describedby={describedBy(
                                        'author_id',
                                        errors.author_id,
                                        suggestedAuthor,
                                    )}
                                    className={controlClass}
                                >
                                    <option value="">Escolha um autor</option>
                                    {authors.map((author) => (
                                        <option
                                            key={author.id}
                                            value={author.id}
                                        >
                                            {author.name}
                                        </option>
                                    ))}
                                </select>
                            </Field>

                            <Field
                                id="category_id"
                                label="Categoria"
                                error={errors.category_id}
                            >
                                <select
                                    id="category_id"
                                    required
                                    value={data.category_id}
                                    onChange={(event) =>
                                        setData(
                                            'category_id',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={
                                        errors.category_id ? true : undefined
                                    }
                                    aria-describedby={describedBy(
                                        'category_id',
                                        errors.category_id,
                                    )}
                                    className={controlClass}
                                >
                                    <option value="">
                                        Escolha uma categoria
                                    </option>
                                    {grouped.map(({ group, label, items }) => (
                                        <optgroup key={group} label={label}>
                                            {items.map((category) => (
                                                <option
                                                    key={category.id}
                                                    value={category.id}
                                                >
                                                    {category.name}
                                                </option>
                                            ))}
                                        </optgroup>
                                    ))}
                                </select>
                            </Field>
                        </div>

                        <div className="grid gap-6 sm:grid-cols-[1fr_9rem_9rem]">
                            <Field
                                id="publisher"
                                label="Editora"
                                error={errors.publisher}
                            >
                                <input
                                    id="publisher"
                                    required
                                    maxLength={255}
                                    value={data.publisher}
                                    onChange={(event) =>
                                        setData('publisher', event.target.value)
                                    }
                                    aria-invalid={
                                        errors.publisher ? true : undefined
                                    }
                                    aria-describedby={describedBy(
                                        'publisher',
                                        errors.publisher,
                                    )}
                                    className={controlClass}
                                />
                            </Field>
                            <Field
                                id="publication_year"
                                label="Ano"
                                error={errors.publication_year}
                            >
                                <input
                                    id="publication_year"
                                    type="number"
                                    inputMode="numeric"
                                    min={1450}
                                    max={new Date().getFullYear()}
                                    required
                                    value={data.publication_year}
                                    onChange={(event) =>
                                        setData(
                                            'publication_year',
                                            event.target.value,
                                        )
                                    }
                                    aria-invalid={
                                        errors.publication_year
                                            ? true
                                            : undefined
                                    }
                                    aria-describedby={describedBy(
                                        'publication_year',
                                        errors.publication_year,
                                    )}
                                    className={controlClass}
                                />
                            </Field>
                            <Field
                                id="pages"
                                label="Páginas"
                                error={errors.pages}
                            >
                                <input
                                    id="pages"
                                    type="number"
                                    inputMode="numeric"
                                    min={1}
                                    max={20000}
                                    required
                                    value={data.pages}
                                    onChange={(event) =>
                                        setData('pages', event.target.value)
                                    }
                                    aria-invalid={
                                        errors.pages ? true : undefined
                                    }
                                    aria-describedby={describedBy(
                                        'pages',
                                        errors.pages,
                                    )}
                                    className={controlClass}
                                />
                            </Field>
                        </div>

                        <Field
                            id="synopsis"
                            label="Sinopse (opcional)"
                            error={errors.synopsis}
                            hint={`${data.synopsis.length.toLocaleString('pt-BR')} de 5.000 caracteres`}
                        >
                            <Textarea
                                id="synopsis"
                                maxLength={5000}
                                rows={7}
                                value={data.synopsis}
                                onChange={(event) =>
                                    setData('synopsis', event.target.value)
                                }
                                aria-invalid={
                                    errors.synopsis ? true : undefined
                                }
                                aria-describedby={describedBy(
                                    'synopsis',
                                    errors.synopsis,
                                    true,
                                )}
                            />
                        </Field>

                        <div className="grid gap-6 sm:grid-cols-2">
                            <div>
                                <Dropzone
                                    id="cover"
                                    label="Capa"
                                    kind="image"
                                    accept={IMAGE_TYPES}
                                    maxBytes={MAX_COVER}
                                    hint="Opcional. JPG, PNG ou WebP, até 2 MB e com pelo menos 200×300 px."
                                    onFile={(file) => {
                                        setData((current) => ({
                                            ...current,
                                            cover: file,
                                            external_cover_url: file
                                                ? ''
                                                : current.external_cover_url,
                                        }));
                                    }}
                                    error={
                                        errors.cover ??
                                        errors.external_cover_url
                                    }
                                />
                                {data.external_cover_url && !data.cover && (
                                    <label className="mt-2 flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked
                                            onChange={() =>
                                                setData(
                                                    'external_cover_url',
                                                    '',
                                                )
                                            }
                                            className="size-4 accent-grape"
                                        />
                                        Usar a capa sugerida pelo Google Books
                                    </label>
                                )}
                                {editing && book.cover_url && !data.cover && (
                                    <label className="mt-2 flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={data.remove_cover}
                                            onChange={(event) =>
                                                setData(
                                                    'remove_cover',
                                                    event.target.checked,
                                                )
                                            }
                                            className="size-4 accent-grape"
                                        />
                                        Remover a capa atual
                                    </label>
                                )}
                            </div>
                            <div>
                                <Dropzone
                                    id="pdf"
                                    label="PDF do livro"
                                    kind="pdf"
                                    accept={['application/pdf']}
                                    maxBytes={MAX_PDF}
                                    current={
                                        editing && book.has_pdf
                                            ? 'PDF enviado'
                                            : null
                                    }
                                    hint="Opcional. Até 20 MB. Fica disponível para download."
                                    onFile={(file) => setData('pdf', file)}
                                    error={errors.pdf}
                                />
                                {editing && book.has_pdf && !data.pdf && (
                                    <label className="mt-2 flex items-center gap-2 text-sm">
                                        <input
                                            type="checkbox"
                                            checked={data.remove_pdf}
                                            onChange={(event) =>
                                                setData(
                                                    'remove_pdf',
                                                    event.target.checked,
                                                )
                                            }
                                            className="size-4 accent-grape"
                                        />
                                        Remover o PDF atual
                                    </label>
                                )}
                            </div>
                        </div>

                        {progress && (
                            <div className="space-y-1">
                                <p className="text-sm text-muted-foreground">
                                    Enviando arquivos… {progress.percentage}%
                                </p>
                                <progress
                                    value={progress.percentage}
                                    max={100}
                                    className="h-2 w-full accent-grape"
                                >
                                    {progress.percentage}%
                                </progress>
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
                            <Button
                                type="submit"
                                size="lg"
                                className="rounded-full px-8"
                                disabled={processing || authors.length === 0}
                            >
                                {processing
                                    ? 'Salvando…'
                                    : editing
                                      ? 'Salvar alterações'
                                      : 'Publicar livro'}
                            </Button>
                            <Button
                                asChild
                                variant="ghost"
                                size="lg"
                                className="rounded-full"
                            >
                                <Link
                                    href={
                                        editing
                                            ? show.url(book.id)
                                            : dashboard.url()
                                    }
                                >
                                    Cancelar
                                </Link>
                            </Button>
                            {editing && (
                                <div className="ml-auto">
                                    <ConfirmDelete
                                        url={destroy.url(book.id)}
                                        title={`Excluir “${book.title}”?`}
                                        description="O livro sai do catálogo e a capa e o PDF enviados são apagados. Não dá para desfazer."
                                        confirmLabel="Excluir livro"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    <aside
                        aria-label="Prévia"
                        className="order-first lg:order-none"
                    >
                        <div className="sticky top-6 mx-auto max-w-[14rem] lg:max-w-none">
                            <p className="mb-3 text-sm font-semibold text-muted-foreground">
                                Prévia no catálogo
                            </p>
                            <BookCover
                                title={data.title || 'Título do livro'}
                                author={authorName}
                                coverUrl={previewCover}
                                tilt
                            />
                            <p className="mt-3 leading-snug font-semibold">
                                {data.title || 'Título do livro'}
                            </p>
                            <p className="text-sm text-muted-foreground">
                                {authorName ?? 'Autor'}
                            </p>
                        </div>
                    </aside>
                </form>
            </div>
        </>
    );
}

BookForm.layout = (props: FormProps) => ({
    breadcrumbs: [
        { title: 'Meu painel', href: dashboard() },
        { title: props.book ? 'Editar livro' : 'Publicar livro', href: '#' },
    ],
});
