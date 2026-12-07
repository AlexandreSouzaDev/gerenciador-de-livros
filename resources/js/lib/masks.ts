export function onlyDigits(value: string): string {
    return value.replace(/\D/g, '');
}

function group(value: string, sizes: number[]): string {
    const parts: string[] = [];
    let index = 0;

    for (const size of sizes) {
        if (index >= value.length) {
            break;
        }

        parts.push(value.slice(index, index + size));
        index += size;
    }

    return parts.join('-');
}

/**
 * Máscara de digitação para ISBN (apenas visual — a validação real é no
 * servidor). ISBN-13 começa com 978/979; o resto é tratado como ISBN-10.
 */
export function maskIsbn(value: string): string {
    const clean = value.toUpperCase().replace(/[^0-9X]/g, '');
    const isIsbn13 = clean.startsWith('978') || clean.startsWith('979');

    if (isIsbn13) {
        return group(onlyDigits(clean).slice(0, 13), [3, 1, 3, 5, 1]);
    }

    const digits = onlyDigits(clean).slice(0, 10);
    const withCheck =
        digits.length === 9 && clean.endsWith('X') ? `${digits}X` : digits;

    return group(withCheck, [1, 4, 4, 1]);
}

export function maskCep(value: string): string {
    const digits = onlyDigits(value).slice(0, 8);

    return digits.length > 5
        ? `${digits.slice(0, 5)}-${digits.slice(5)}`
        : digits;
}
