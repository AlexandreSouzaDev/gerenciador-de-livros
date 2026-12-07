<?php

namespace App\Support;

/**
 * Normaliza ISBNs para o formato canônico usado no banco: ISBN-13 só com dígitos.
 * Aceita hífens e espaços, converte ISBN-10 e confere o dígito verificador.
 */
final class Isbn
{
    public static function normalize(string $value): ?string
    {
        $clean = strtoupper((string) preg_replace('/[\s-]+/', '', $value));

        if (preg_match('/^\d{9}[\dX]$/', $clean) === 1) {
            return self::isValidIsbn10($clean)
                ? self::toIsbn13(substr($clean, 0, 9))
                : null;
        }

        if (preg_match('/^\d{13}$/', $clean) === 1) {
            return self::checkDigit13(substr($clean, 0, 12)) === $clean[12]
                ? $clean
                : null;
        }

        return null;
    }

    public static function format(string $isbn13): string
    {
        return substr($isbn13, 0, 3).'-'.substr($isbn13, 3);
    }

    private static function isValidIsbn10(string $isbn): bool
    {
        $sum = 0;

        for ($i = 0; $i < 10; $i++) {
            $digit = $isbn[$i] === 'X' ? 10 : (int) $isbn[$i];

            if ($digit === 10 && $i !== 9) {
                return false;
            }

            $sum += $digit * (10 - $i);
        }

        return $sum % 11 === 0;
    }

    private static function toIsbn13(string $nineDigits): string
    {
        $body = '978'.$nineDigits;

        return $body.self::checkDigit13($body);
    }

    private static function checkDigit13(string $twelveDigits): string
    {
        $sum = 0;

        for ($i = 0; $i < 12; $i++) {
            $sum += (int) $twelveDigits[$i] * ($i % 2 === 0 ? 1 : 3);
        }

        return (string) ((10 - $sum % 10) % 10);
    }
}
