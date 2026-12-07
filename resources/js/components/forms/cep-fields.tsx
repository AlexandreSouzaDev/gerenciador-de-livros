import { LoaderCircle } from 'lucide-react';
import { useCep } from '@/hooks/use-cep';
import { maskCep } from '@/lib/masks';
import { Field, controlClass, describedBy } from './field';

export type AddressData = {
    cep: string;
    street: string;
    city: string;
    state: string;
};

type CepFieldsProps = {
    data: AddressData;
    setData: <K extends keyof AddressData>(
        key: K,
        value: AddressData[K],
    ) => void;
    errors: Partial<Record<keyof AddressData, string>>;
};

/** CEP com máscara que preenche rua, cidade e UF ao completar 8 dígitos. */
export function CepFields({ data, setData, errors }: CepFieldsProps) {
    const cep = useCep();

    const onCepChange = async (value: string) => {
        const masked = maskCep(value);
        setData('cep', masked);

        if (masked.replace(/\D/g, '').length === 8) {
            const address = await cep.lookup(masked);

            if (address) {
                setData(
                    'street',
                    [address.street, address.neighborhood]
                        .filter(Boolean)
                        .join(', '),
                );
                setData('city', address.city);
                setData('state', address.state);
            }
        }
    };

    const cepHint =
        cep.status === 'loading'
            ? 'Buscando endereço…'
            : cep.status === 'found'
              ? 'Endereço preenchido pelo CEP.'
              : cep.status === 'not_found'
                ? 'CEP não encontrado. Preencha o endereço à mão.'
                : cep.status === 'error'
                  ? cep.message
                  : 'Opcional. Preenchemos o endereço para você.';

    return (
        <fieldset className="grid gap-5 sm:grid-cols-[10rem_1fr]">
            <legend className="sr-only">Endereço</legend>
            <Field
                id="cep"
                label="CEP"
                error={errors.cep}
                hint={<span aria-live="polite">{cepHint}</span>}
            >
                <div className="relative">
                    <input
                        id="cep"
                        inputMode="numeric"
                        autoComplete="postal-code"
                        value={data.cep}
                        onChange={(event) =>
                            void onCepChange(event.target.value)
                        }
                        placeholder="00000-000"
                        aria-invalid={errors.cep ? true : undefined}
                        aria-describedby={describedBy('cep', errors.cep, true)}
                        className={controlClass}
                    />
                    {cep.status === 'loading' && (
                        <LoaderCircle
                            className="absolute top-3 right-3 size-5 animate-spin text-muted-foreground"
                            aria-hidden="true"
                        />
                    )}
                </div>
            </Field>
            <Field id="street" label="Endereço" error={errors.street}>
                <input
                    id="street"
                    autoComplete="street-address"
                    value={data.street}
                    onChange={(event) => setData('street', event.target.value)}
                    aria-invalid={errors.street ? true : undefined}
                    aria-describedby={describedBy('street', errors.street)}
                    className={controlClass}
                />
            </Field>
            <Field
                id="city"
                label="Cidade"
                error={errors.city}
                className="sm:col-start-2"
            >
                <input
                    id="city"
                    autoComplete="address-level2"
                    value={data.city}
                    onChange={(event) => setData('city', event.target.value)}
                    aria-invalid={errors.city ? true : undefined}
                    aria-describedby={describedBy('city', errors.city)}
                    className={controlClass}
                />
            </Field>
            <Field
                id="state"
                label="UF"
                error={errors.state}
                className="sm:col-start-1 sm:row-start-2"
            >
                <input
                    id="state"
                    autoComplete="address-level1"
                    maxLength={2}
                    value={data.state}
                    onChange={(event) =>
                        setData('state', event.target.value.toUpperCase())
                    }
                    aria-invalid={errors.state ? true : undefined}
                    aria-describedby={describedBy('state', errors.state)}
                    className={controlClass}
                />
            </Field>
        </fieldset>
    );
}
