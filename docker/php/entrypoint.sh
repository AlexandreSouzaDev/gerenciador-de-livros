#!/bin/sh
set -e

# Caches de produção e, se pedido, migrations antes de subir o PHP-FPM.
php artisan storage:link --force >/dev/null 2>&1 || true
php artisan optimize

if [ "${RUN_MIGRATIONS:-true}" = "true" ]; then
    php artisan migrate --force --seed
fi

# Acervo de demonstração (para apresentar o projeto). Nunca ligue em produção real.
if [ "${SEED_DEMO:-false}" = "true" ]; then
    php artisan db:seed --class=DemoSeeder --force
fi

exec "$@"
