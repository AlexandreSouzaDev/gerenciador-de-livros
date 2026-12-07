import { Head, Link, useForm, usePage } from '@inertiajs/react';
import type { FormEvent } from 'react';
import { AuthorAvatar } from '@/components/authors/author-avatar';
import { CepFields } from '@/components/forms/cep-fields';
import { ConfirmDelete } from '@/components/forms/confirm-delete';
import { Dropzone } from '@/components/forms/dropzone';
import {
    Field,
    Textarea,
    controlClass,
    describedBy,
} from '@/components/forms/field';
import { Button } from '@/components/ui/button';
import { maskCep } from '@/lib/masks';
import { dashboard } from '@/routes';
import { destroy, show, store, update } from '@/routes/authors';
import type { Author } from '@/types';

type AuthorFormData = {
    name: string;
    bio: string;
    cep: string;
    street: string;
    city: string;
    state: string;
    photo: File | null;
    remove_photo: boolean;
};

export default function AuthorForm({ author }: { author: Author | null }) {
    const editing = author !== null;
    const { errors: pageErrors } = usePage<{ errors: Record<string, string> }>()
        .props;

    const form = useForm<AuthorFormData>({
        name: author?.name ?? '',
        bio: author?.bio ?? '',
        cep: author?.cep ? maskCep(author.cep) : '',
        street: author?.street ?? '',
        city: author?.city ?? '',
        state: author?.state ?? '',
        photo: null,
        remove_photo: false,
    });
    const { data, setData, errors, processing } = form;

    const submit = (event: FormEvent) => {
        event.preventDefault();

        if (editing) {
            form.transform((values) => ({ ...values, _method: 'put' }));
            form.post(update.url(author.id), { forceFormData: true });
        } else {
            form.post(store.url(), { forceFormData: true });
        }
    };

    return (
        <>
            <Head
                title={editing ? `Editar ${author.name}` : 'Cadastrar autor'}
            />

            <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
                <div className="flex items-center gap-5">
                    <AuthorAvatar
                        name={data.name || 'Novo autor'}
                        photoUrl={
                            data.remove_photo
                                ? null
                                : (author?.photo_url ?? null)
                        }
                        className="w-16 text-xl"
                    />
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            {editing ? 'Editar autor' : 'Cadastrar autor'}
                        </h1>
                        <p className="mt-1 text-muted-foreground">
                            Autores ficam ligados à sua editora.
                        </p>
                    </div>
                </div>

                {pageErrors.author && (
                    <p
                        role="alert"
                        className="mt-6 rounded-2xl bg-coral-soft p-4 text-ink"
                    >
                        {pageErrors.author}
                    </p>
                )}

                <form onSubmit={submit} className="mt-8 space-y-6" noValidate>
                    <Field id="name" label="Nome" error={errors.name}>
                        <input
                            id="name"
                            required
                            maxLength={255}
                            autoComplete="off"
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            aria-invalid={errors.name ? true : undefined}
                            aria-describedby={describedBy('name', errors.name)}
                            className={controlClass}
                        />
                    </Field>

                    <Field
                        id="bio"
                        label="Sobre o autor"
                        error={errors.bio}
                        hint="Opcional. Até 2.000 caracteres."
                    >
                        <Textarea
                            id="bio"
                            maxLength={2000}
                            rows={5}
                            value={data.bio}
                            onChange={(event) =>
                                setData('bio', event.target.value)
                            }
                            aria-describedby={describedBy(
                                'bio',
                                errors.bio,
                                true,
                            )}
                        />
                    </Field>

                    <CepFields
                        data={data}
                        setData={(key, value) =>
                            setData((current) => ({ ...current, [key]: value }))
                        }
                        errors={errors}
                    />

                    <div>
                        <Dropzone
                            id="photo"
                            label="Foto"
                            kind="image"
                            accept={['image/jpeg', 'image/png', 'image/webp']}
                            maxBytes={2 * 1024 * 1024}
                            current={author?.photo_url ?? null}
                            hint="Opcional. JPG, PNG ou WebP até 2 MB."
                            onFile={(file) => setData('photo', file)}
                            error={errors.photo}
                        />
                        {editing && author.photo_url && !data.photo && (
                            <label className="mt-2 flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={data.remove_photo}
                                    onChange={(event) =>
                                        setData(
                                            'remove_photo',
                                            event.target.checked,
                                        )
                                    }
                                    className="size-4 accent-grape"
                                />
                                Remover a foto atual
                            </label>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 border-t border-border pt-6">
                        <Button
                            type="submit"
                            size="lg"
                            className="rounded-full px-8"
                            disabled={processing}
                        >
                            {processing
                                ? 'Salvando…'
                                : editing
                                  ? 'Salvar alterações'
                                  : 'Cadastrar autor'}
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
                                        ? show.url(author.id)
                                        : dashboard.url()
                                }
                            >
                                Cancelar
                            </Link>
                        </Button>
                        {editing && (
                            <div className="ml-auto">
                                <ConfirmDelete
                                    url={destroy.url(author.id)}
                                    title={`Excluir ${author.name}?`}
                                    description="Só é possível excluir autores sem livros publicados. A foto enviada também é apagada."
                                    confirmLabel="Excluir autor"
                                />
                            </div>
                        )}
                    </div>
                </form>
            </div>
        </>
    );
}

AuthorForm.layout = (props: { author: Author | null }) => ({
    breadcrumbs: [
        { title: 'Meu painel', href: dashboard() },
        { title: props.author ? 'Editar autor' : 'Cadastrar autor', href: '#' },
    ],
});
