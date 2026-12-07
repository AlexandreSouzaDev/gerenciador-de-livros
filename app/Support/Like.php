<?php

namespace App\Support;

/**
 * Monta padrões LIKE seguros: o termo do usuário é tratado como texto,
 * nunca como curinga. Usa "!" como caractere de escape porque a barra
 * invertida se comporta diferente no MySQL e no SQLite.
 */
final class Like
{
    public const ESCAPE = '!';

    public static function contains(string $term): string
    {
        $escaped = str_replace(
            [self::ESCAPE, '%', '_'],
            [self::ESCAPE.self::ESCAPE, self::ESCAPE.'%', self::ESCAPE.'_'],
            trim($term),
        );

        return '%'.$escaped.'%';
    }
}
