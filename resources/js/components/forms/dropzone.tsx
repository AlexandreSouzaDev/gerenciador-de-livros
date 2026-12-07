import { FileText, ImagePlus, UploadCloud, X } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { cn } from '@/lib/utils';

type DropzoneProps = {
    id: string;
    label: string;
    kind: 'image' | 'pdf';
    accept: string[];
    maxBytes: number;
    onFile: (file: File | null) => void;
    /** Arquivo já salvo (edição): URL da imagem ou nome do PDF. */
    current?: string | null;
    hint?: string;
    error?: string;
};

export function formatBytes(bytes: number): string {
    if (bytes < 1024 * 1024) {
        return `${Math.round(bytes / 1024)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/**
 * Área de upload com arrastar-e-soltar, prévia e validação no navegador
 * (tipo e tamanho). O servidor valida de novo: isto só poupa a espera.
 */
export function Dropzone({
    id,
    label,
    kind,
    accept,
    maxBytes,
    onFile,
    current,
    hint,
    error,
}: DropzoneProps) {
    const [file, setFile] = useState<File | null>(null);
    const [preview, setPreview] = useState<string | null>(null);
    const [localError, setLocalError] = useState('');
    const [dragging, setDragging] = useState(false);
    const hintId = useId();
    const labelId = useId();
    const errorId = useId();

    useEffect(() => {
        if (!file || kind !== 'image') {
            setPreview(null);

            return;
        }

        const url = URL.createObjectURL(file);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [file, kind]);

    const accepts = (candidate: File) => {
        if (!accept.includes(candidate.type)) {
            setLocalError(
                `Formato não aceito. Envie ${kind === 'pdf' ? 'um PDF' : 'JPG, PNG ou WebP'}.`,
            );

            return false;
        }

        if (candidate.size > maxBytes) {
            setLocalError(`O arquivo é maior que ${formatBytes(maxBytes)}.`);

            return false;
        }

        return true;
    };

    const choose = (candidate: File | undefined) => {
        if (!candidate) {
            return;
        }

        if (!accepts(candidate)) {
            return;
        }

        setLocalError('');
        setFile(candidate);
        onFile(candidate);
    };

    const onChange = (event: ChangeEvent<HTMLInputElement>) => {
        choose(event.target.files?.[0]);
        event.target.value = '';
    };

    const onDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setDragging(false);
        choose(event.dataTransfer.files[0]);
    };

    const clear = () => {
        setFile(null);
        setLocalError('');
        onFile(null);
    };

    const message = localError || error;
    const Icon = kind === 'pdf' ? FileText : ImagePlus;
    const existingImage = kind === 'image' && !file ? current : null;

    return (
        <div>
            <label
                htmlFor={id}
                onDragOver={(event) => {
                    event.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                className={cn(
                    'flex cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-input bg-card p-4 transition-colors focus-within:border-ring hover:border-grape/60',
                    dragging && 'border-grape bg-grape-soft',
                    message && 'border-destructive',
                )}
            >
                {preview || existingImage ? (
                    <img
                        src={preview ?? existingImage ?? ''}
                        alt=""
                        className="h-24 w-16 shrink-0 rounded-[3px] object-cover shadow"
                    />
                ) : (
                    <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-muted">
                        {file ? (
                            <Icon className="size-6" aria-hidden="true" />
                        ) : (
                            <UploadCloud
                                className="size-6"
                                aria-hidden="true"
                            />
                        )}
                    </span>
                )}
                <span className="min-w-0 flex-1">
                    <span id={labelId} className="block font-semibold">
                        {label}
                    </span>
                    {file ? (
                        <span className="mt-0.5 block text-sm">
                            <span className="font-medium [overflow-wrap:anywhere]">
                                {file.name}
                            </span>{' '}
                            <span className="text-muted-foreground">
                                ({formatBytes(file.size)})
                            </span>
                        </span>
                    ) : (
                        <span
                            id={hintId}
                            className="mt-0.5 block text-sm text-muted-foreground"
                        >
                            {current && kind === 'pdf'
                                ? `Atual: ${current}. `
                                : ''}
                            {hint ??
                                'Arraste o arquivo para cá ou clique para escolher.'}
                        </span>
                    )}
                </span>
                <input
                    id={id}
                    type="file"
                    accept={accept.join(',')}
                    aria-labelledby={labelId}
                    onChange={onChange}
                    aria-describedby={`${hintId} ${message ? errorId : ''}`.trim()}
                    aria-invalid={message ? true : undefined}
                    className="sr-only"
                />
            </label>
            {file && (
                <button
                    type="button"
                    onClick={clear}
                    aria-label="Remover arquivo"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
                >
                    <X className="size-4" aria-hidden="true" />
                    Remover
                </button>
            )}
            {message && (
                <p
                    id={errorId}
                    role="alert"
                    className="mt-2 text-sm text-destructive"
                >
                    {message}
                </p>
            )}
        </div>
    );
}
