# Renovação do Gerenciador de Livros — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reconstruir o Gerenciador de Livros sobre Laravel 13 + Inertia/React/TS, com segurança corrigida, interface nova e as mesmas integrações e endpoints.

**Architecture:** Esqueleto do Laravel 13 React Starter Kit (Fortify, Inertia 3, Wayfinder, Tailwind 4, vite-plus). Back-end em camadas: Controller fino → Form Request → Action → Model; Policies para dono; clientes HTTP com DTOs; API Resources como contrato com o React. Front em páginas Inertia + componentes/hooks testados com Vitest (`vp test`).

**Tech Stack:** PHP 8.3+, Laravel ^13.17, Fortify, Inertia ^3, Wayfinder, PHPUnit 12, Larastan (nível 7 do kit), Pint; React 19, TypeScript, Tailwind 4, Radix, lucide-react, sonner, `motion`; MySQL 8.4 / SQLite (testes).

**Spec:** `docs/design/2026-12-06-renovacao.md`

## Global Constraints

- PHP `^8.3`, `laravel/framework ^13.17`, Node 22. Nada carregado de CDN (fontes via `@fontsource`).
- Testes PHP em **PHPUnit** (padrão do kit; o spec citava Pest — segue o kit). Larastan nível **7** (do kit).
- Toda copy de interface em **PT-BR**; identificadores de código em inglês.
- **Endpoints mantidos** (condição da aprovação): `GET /books`, `GET /books/{id}` (numérico → local; senão → volume do Google), `GET /books/search?query=`, `GET /books/{id}/download`, `GET /cep/{cep}` (JSON, público), resources `/books` e `/authors`. URLs por **id** (sem slug em livro/autor); slug só em categoria.
- Integrações mantidas: Google Books, BrasilAPI (CEP), AWS S3 (opcional; local por padrão).
- Paleta: tinta `#1E1B4B`, roxo `#6D28D9`, sol `#FACC15`, coral `#FB7185`, menta `#2DD4BF`, papel `#FBF8F3`. Texto sobre sol/coral/menta é sempre tinta (contraste AA).
- Fontes: Bricolage Grotesque (títulos), Instrument Sans (texto).
- `per_page` ∈ {12, 24, 48}, padrão 24. Busca `query`: `required|string|min:2|max:120`.
- Throttle: login 5/min (kit), sugestões 30/min por IP, CEP 10/min por IP, lookup/import 20/min por usuário, download 20/min por IP.
- Senha: `Password::min(10)->letters()->numbers()`, + `uncompromised()` em produção.
- Capa: `jpg,jpeg,png,webp`, ≤ 2048 KB, ≥ 200×300 px. PDF: `mimetypes:application/pdf`, ≤ 20480 KB.
- HTTP externo: TLS ligado, timeout 5 s, 2 retries de 200 ms, cache 1 h (busca) / 6 h (volume e CEP). Chave nunca em log nem em mensagem.
- Usuário demo: `demo@gerenciador.test` / `gerenciador2026` (só seeder local).
- Toda animação respeita `prefers-reduced-motion` e tem caminho por teclado.

## Review Focus

1. **Google Books fora do ar ou com cota estourada (HTTP 429/5xx/timeout)** → busca mostra os resultados do acervo + aviso, nunca 500. Teste na Task 7.
2. **Capa quebrada** (arquivo sumiu do disco/S3 ou thumbnail do Google 404) → cai na capa gerada. Teste na Task 10.
3. **Busca com `%`, `_`, acentos ou ISBN com hífen** → curingas escapados, ISBN normalizado antes de comparar. Teste na Task 7.
4. **Excluir autor que tem livros** → bloqueado com mensagem (FK `restrictOnDelete`), sem apagar livros em cascata. Teste na Task 6.
5. **PDF maior que o limite** → erro de validação amigável, não 413/500 (limites de PHP e Nginx acima de 20 MB). Teste na Task 6; limites na Task 13.

---

## Mapa de arquivos

```
app/
  Actions/Books/{CreateBook,UpdateBook,DeleteBook,ImportGoogleBook}.php
  Actions/Authors/{CreateAuthor,UpdateAuthor,DeleteAuthor}.php
  Data/{ExternalBook,Address}.php                 DTOs readonly
  Exceptions/ExternalServiceUnavailable.php
  Http/Controllers/{HomeController,BookController,BookSearchController,
                    ExternalBookController,BookDownloadController,
                    AuthorController,CepController,DashboardController}.php
  Http/Middleware/SecurityHeaders.php
  Http/Requests/Books/{StoreBookRequest,UpdateBookRequest,CatalogRequest,SearchRequest}.php
  Http/Requests/Authors/{StoreAuthorRequest,UpdateAuthorRequest}.php
  Http/Resources/{BookResource,AuthorResource,CategoryResource}.php
  Models/{Book,Author,Category}.php
  Policies/{BookPolicy,AuthorPolicy}.php
  Rules/ValidIsbn.php
  Services/GoogleBooks/GoogleBooksClient.php
  Services/BrasilApi/CepClient.php
  Services/Catalog/CategoryMatcher.php
  Services/Files/FileStore.php
  Support/Isbn.php
config/catalog.php                                 categorias + mapa Google→local
resources/js/
  pages/{home,dashboard}.tsx, pages/books/{index,show,external,search,form}.tsx,
  pages/authors/{index,show,form}.tsx, pages/errors/error.tsx
  layouts/{public-layout,dashboard-layout}.tsx
  components/books/{book-cover,book-card,book-grid,book-form,isbn-lookup}.tsx
  components/catalog/{category-sidebar,category-pills,carousel,count-up,faq}.tsx
  components/search/command-palette.tsx, components/shelf/shelf-drawer.tsx
  components/forms/{dropzone,cep-fields}.tsx, components/brand/{logo,illustrations}.tsx
  hooks/{use-debounce,use-shelf,use-cep,use-reduced-motion}.ts
  lib/{masks,cover-palette,http}.ts
  types/models.ts
tests/Feature/{Books,Authors,Catalog,Security,External}/…  tests/Unit/…
resources/js/**/*.test.ts(x)
```

---

### Task 1: Esqueleto Laravel 13 no repositório

**Files:**

- Delete: tudo do app antigo exceto `.git/`, `docs/`, `app/.github/images/` (movidas para `docs/legacy/`)
- Create: arquivos do `laravel/react-starter-kit` (commit de 2026-12-02)
- Modify: `.env.example`, `config/app.php` (locale `pt_BR`, timezone `America/Sao_Paulo`), `config/services.php`, `config/filesystems.php`, `.gitignore`, `composer.json` (name `alexandresouzadev/gerenciador-de-livros`)
- Create: `lang/pt_BR/{validation,auth,passwords,pagination}.php`

**Interfaces:**

- Produces: `config('services.google_books.key')` (nullable), `config('services.google_books.base_url')` = `https://www.googleapis.com/books/v1`, `config('services.brasilapi.base_url')` = `https://brasilapi.com.br/api`; discos `covers` (public; `local` em `storage/app/public/covers` ou `s3` via `COVERS_DISK`) e `books` (privado; `storage/app/private/books` ou `s3` via `BOOKS_DISK`).

- [ ] **Step 1:** Copiar o kit sobre o repo, `git rm -r --cached vendor`, apagar arquivos antigos, mover screenshots para `docs/legacy/`.
- [ ] **Step 2:** `composer install && cp .env.example .env && php artisan key:generate && php artisan migrate && npm ci` — esperado: sem erros.
- [ ] **Step 3:** `php artisan test` — esperado: testes de auth do kit PASS.
- [ ] **Step 4:** `npm run build && npm run types:check` — esperado: build OK.
- [ ] **Step 5:** Commit `chore: recria projeto sobre Laravel 13 React Starter Kit`.

### Task 2: ISBN

**Files:** Create `app/Support/Isbn.php`, `app/Rules/ValidIsbn.php`; Test `tests/Unit/IsbnTest.php`

**Interfaces:**

- Produces: `Isbn::normalize(string $value): ?string` (retorna ISBN-13 só com dígitos ou `null` se inválido; aceita hífens/espaços, converte ISBN-10); `Isbn::format(string $isbn13): string` (`978-0-306-40615-7` → agrupamento simples `978-0306406157`); regra `new ValidIsbn`.

- [ ] **Step 1: Testes**

```php
public function test_normalizes_isbn13_with_hyphens(): void
{ $this->assertSame('9780306406157', Isbn::normalize('978-0-306-40615-7')); }
public function test_converts_isbn10_to_isbn13(): void
{ $this->assertSame('9780306406157', Isbn::normalize('0-306-40615-2')); }
public function test_accepts_isbn10_with_x_check_digit(): void
{ $this->assertSame('9780803901889', Isbn::normalize('080390188X')); }
public function test_rejects_wrong_checksum(): void
{ $this->assertNull(Isbn::normalize('9780306406158')); }
public function test_rejects_garbage(): void
{ $this->assertNull(Isbn::normalize('abc')); }
```

Mais: `ValidIsbn` falha com mensagem `O :attribute não é um ISBN válido.`

- [ ] **Step 2:** `php artisan test --filter=IsbnTest` → FAIL (classe inexistente).
- [ ] **Step 3:** Implementar (checksum ISBN-10 mod 11, ISBN-13 mod 10 pesos 1/3).
- [ ] **Step 4:** → PASS. **Step 5:** Commit `feat: normalização e validação de ISBN`.

### Task 3: Modelo de dados

**Files:**

- Create: migrations `create_categories_table`, `create_authors_table`, `create_books_table`; models `Category`, `Author`, `Book`; factories; `config/catalog.php`; `database/seeders/CategorySeeder.php`
- Modify: `app/Models/User.php` (relações)
- Test: `tests/Feature/Models/ModelsTest.php`

**Interfaces:**

- Produces:
    - `categories(id, name, slug unique, group enum[literatura,tecnicos,outros], color)`; `authors(id, user_id FK cascade, name, bio text null, photo_path null, cep char(8) null, street, city, state char(2), country default 'Brasil', timestamps)`; `books(id, user_id FK cascade, author_id FK restrictOnDelete, category_id FK restrictOnDelete, title, publisher, publication_year smallint unsigned, pages int unsigned, isbn char(13) unique, synopsis text null, cover_path null, pdf_path null, google_volume_id null index, timestamps)`, índice `(category_id, created_at)`.
    - `User::books(): HasMany`, `User::authors(): HasMany`, `Author::books()`, `Book::author()`, `Book::category()`, `Book::owner()` (belongsTo User via user_id), `Category::books()`.
    - `Book` mutator: `isbn` passa por `Isbn::normalize`.
    - `config('catalog.categories')`: lista `[name, slug, group, color]` com os 30 gêneros dos três grupos do spec; `config('catalog.google_map')`: `['computers' => 'computacao-e-tecnologia', 'juvenile' => 'infantojuvenil', 'poetry' => 'poesia', …]`, fallback `'outros'`.

- [ ] **Step 1: Testes** — `test_author_with_books_cannot_be_deleted` (espera `QueryException` ao `delete()` direto no banco), `test_isbn_is_normalized_on_save` (`'0-306-40615-2'` grava `'9780306406157'`), `test_category_seeder_creates_all_groups` (3 grupos, slug `outros` existe).
- [ ] **Step 2:** FAIL. **Step 3:** Implementar. **Step 4:** PASS + `vendor/bin/phpstan` sem erros.
- [ ] **Step 5:** Commit `feat: categorias, autores e livros com dono`.

### Task 4: Clientes externos (Google Books e BrasilAPI)

**Files:** Create `app/Data/ExternalBook.php`, `app/Data/Address.php`, `app/Exceptions/ExternalServiceUnavailable.php`, `app/Services/GoogleBooks/GoogleBooksClient.php`, `app/Services/BrasilApi/CepClient.php`, `app/Services/Catalog/CategoryMatcher.php`; Test `tests/Feature/External/{GoogleBooksClientTest,CepClientTest,CategoryMatcherTest}.php`

**Interfaces:**

- Produces:
    - `final readonly class ExternalBook(string $volumeId, string $title, array $authors, ?string $publisher, ?int $publishedYear, ?int $pageCount, ?string $isbn, ?string $description, ?string $thumbnailUrl, array $categories)` + `toArray(): array` + `static fromApi(array $item): self` (thumbnail forçado para `https://`, `zoom=1`; `isbn` via `Isbn::normalize` preferindo ISBN_13).
    - `GoogleBooksClient::search(string $query, int $max = 20): Collection<int, ExternalBook>`; `find(string $volumeId): ?ExternalBook`; `findByIsbn(string $isbn): ?ExternalBook`. Lança `ExternalServiceUnavailable` em timeout/429/5xx (após retries). Só envia `key` se configurada.
    - `final readonly class Address(string $cep, string $street, string $neighborhood, string $city, string $state)`; `CepClient::lookup(string $cep): ?Address` (`null` em 404/400; `ExternalServiceUnavailable` em 5xx/timeout).
    - `CategoryMatcher::match(array $googleCategories): Category`.

- [ ] **Step 1: Testes** (com `Http::fake`, `Http::preventStrayRequests()`, `Log::spy()`):
    - `test_search_maps_items_to_external_books` (title, authors, isbn `9780306406157`, thumbnail começa com `https://`).
    - `test_sends_api_key_only_when_configured` (`Http::assertSent` sem `key=` quando `null`; com `key=abc` quando configurada).
    - `test_rate_limit_throws_unavailable_without_leaking_key` (fake 429 → `ExternalServiceUnavailable`; mensagem e `Log` não contêm `abc`).
    - `test_results_are_cached` (2 chamadas → 1 request).
    - `test_cep_lookup_returns_address` / `test_cep_not_found_returns_null` (404).
    - `test_matcher_maps_known_and_falls_back` (`['Computers']`→`computacao-e-tecnologia`, `['Juvenile Fiction']`→`infantojuvenil`, `[]`→`outros`).
- [ ] **Step 2:** FAIL. **Step 3:** Implementar (`Http::baseUrl()->timeout(5)->retry(2, 200, throw: false)`, `Cache::remember`). **Step 4:** PASS.
- [ ] **Step 5:** Commit `feat: clientes Google Books e BrasilAPI com TLS, cache e erros seguros`.

### Task 5: Políticas e armazenamento de arquivos

**Files:** Create `app/Policies/{BookPolicy,AuthorPolicy}.php`, `app/Services/Files/FileStore.php`; Test `tests/Feature/Security/PolicyTest.php`, `tests/Feature/Files/FileStoreTest.php`

**Interfaces:**

- Produces: policies com `viewAny/view` públicos (`?User`), `create` (usuário com e-mail verificado), `update/delete` (`$user->id === $model->user_id`). `FileStore::storeCover(UploadedFile $file): string` (path em `covers`), `storePdf(UploadedFile $file): string` (path em `books`), `delete(?string $path, string $disk): void`, `coverUrl(?string $path): ?string` (path com prefixo `external:` → devolve a URL externa como está), `downloadResponse(Book $book): Response` (S3 → redirect `temporaryUrl` 5 min; local → `download()` com nome `slug-do-titulo.pdf`).

- [ ] **Step 1: Testes** — `test_guest_and_unverified_cannot_create`, `test_only_owner_can_update_and_delete` (livro e autor), `test_store_cover_uses_random_name_on_covers_disk` (`Storage::fake('covers')`, path ≠ nome original), `test_pdf_is_not_publicly_reachable` (`Storage::disk('books')` não tem URL pública / visibility private).
- [ ] **Step 2–4:** FAIL → implementar → PASS. **Step 5:** Commit `feat: políticas de dono e armazenamento seguro de arquivos`.

### Task 6: Gestão de livros e autores (painel)

**Files:**

- Create: `app/Http/Requests/Books/{StoreBookRequest,UpdateBookRequest}.php`, `app/Http/Requests/Authors/{StoreAuthorRequest,UpdateAuthorRequest}.php`, `app/Actions/Books/{CreateBook,UpdateBook,DeleteBook}.php`, `app/Actions/Authors/{CreateAuthor,UpdateAuthor,DeleteAuthor}.php`, `app/Http/Resources/{BookResource,AuthorResource,CategoryResource}.php`, `app/Http/Controllers/{BookController,AuthorController,DashboardController}.php` (métodos de escrita + dashboard)
- Modify: `routes/web.php`
- Test: `tests/Feature/Books/ManageBooksTest.php`, `tests/Feature/Authors/ManageAuthorsTest.php`

**Interfaces:**

- Consumes: Task 3 models, Task 5 `FileStore` e policies, Task 2 `ValidIsbn`.
- Produces:
    - Rotas (middleware `auth`, `verified` nas de escrita): `books.create|store|edit|update|destroy`, `authors.create|store|edit|update|destroy`, `dashboard`.
    - `StoreBookRequest` regras: `title required|max:255`, `author_id required` + `Rule::exists('authors','id')->where('user_id', auth id)`, `category_id required|exists:categories,id`, `publisher required|max:255`, `publication_year required|integer|between:1450,<ano atual>`, `pages required|integer|between:1,20000`, `isbn required` + `ValidIsbn` + único após normalizar, `synopsis nullable|max:5000`, `cover`/`pdf` conforme Global Constraints, `google_volume_id nullable|max:32`.
    - `StoreAuthorRequest`: `name required|max:255`, `bio nullable|max:2000`, `cep nullable|regex:/^\d{5}-?\d{3}$/`, `street|city nullable|max:255`, `state nullable|size:2`, `photo` como capa (sem mínimo de dimensão, ≥ 96×96).
    - `CreateBook::handle(User $user, array $data, ?UploadedFile $cover, ?UploadedFile $pdf): Book` (transação; arquivos apagados se o insert falhar). `UpdateBook::handle(Book $book, array $data, ?UploadedFile $cover, ?UploadedFile $pdf, bool $removeCover = false): Book` (apaga arquivo antigo **após commit**). `DeleteBook::handle(Book $book): void`. `DeleteAuthor::handle(Author $author): void` lança `ValidationException` (`author` → `Este autor tem livros cadastrados. Mova ou exclua os livros antes.`) se houver livros.
    - `BookResource` → `{id, title, author:{id,name}, category:{slug,name,color}, publisher, publication_year, pages, isbn, isbn_formatted, synopsis, cover_url, has_pdf, download_url, created_at, can:{update,delete}}`; `AuthorResource` → `{id, name, bio, photo_url, city, state, books_count, can}`.
    - `dashboard` props: `stats:{books, authors, downloads_enabled}`, `books` (12 mais recentes do usuário), `authors`.
    - Flash: `session('toast')` = `{type: success|error, message}`.

- [ ] **Step 1: Testes**
    - `test_guest_is_redirected_to_login_on_create` / `test_unverified_user_is_redirected_to_verification`.
    - `test_owner_can_create_book_with_cover_and_pdf` (fakes; `assertDatabaseHas books isbn 9780306406157`; arquivos existem).
    - `test_cannot_use_author_from_another_user` (erro em `author_id`).
    - `test_duplicate_isbn_in_other_format_is_rejected` (cadastra `9780306406157`, tenta `0-306-40615-2` → erro `isbn`).
    - `test_pdf_over_20mb_returns_validation_error` (`UploadedFile::fake()->create('x.pdf', 20481, 'application/pdf')` → `assertSessionHasErrors('pdf')`).
    - `test_other_user_gets_403_on_update_and_delete`.
    - `test_update_replaces_cover_and_deletes_old_file`; `test_delete_book_removes_files`.
    - `test_author_with_books_cannot_be_deleted` (erro `author`, autor continua no banco).
- [ ] **Step 2–4:** FAIL → implementar → PASS.
- [ ] **Step 5:** Commit `feat: CRUD de livros e autores com dono, validação e uploads`.

### Task 7: Catálogo público, busca e integrações expostas

**Files:**

- Create: `app/Http/Requests/Books/{CatalogRequest,SearchRequest}.php`, `app/Http/Controllers/{HomeController,BookSearchController,ExternalBookController,BookDownloadController,CepController}.php`, `app/Actions/Books/ImportGoogleBook.php`
- Modify: `BookController` (`index`, `show`), `AuthorController` (`index`, `show`), `routes/web.php`
- Test: `tests/Feature/Catalog/{CatalogTest,SearchTest,ExternalBookTest,DownloadTest,CepEndpointTest,ImportTest}.php`

**Interfaces:**

- Consumes: Tasks 3–6.
- Produces (ordem de registro importa: estáticas antes de `{book}`):
    - `GET /` `home` → props `featured` (8), `recent` (12), `categories` (com `books_count`), `stats {books, authors, publishers}`.
    - `GET /books` `books.index` → `CatalogRequest`: `category` (slug existente), `sort` ∈ {`recent`,`title`,`year`}, `per_page` ∈ {12,24,48}; props `books` (paginado, `withQueryString`), `categories` agrupadas, `filters`.
    - `GET /books/search?query=` `books.search` → props `query`, `local` (paginado 24; título/autor `LIKE` com `%`/`_` escapados; ISBN normalizado com `=`), `google` (lista ou `[]`), `google_unavailable: bool`.
    - `GET /books/suggestions?q=` `books.suggestions` (JSON, throttle 30/min IP) → `{data: [{id,title,author,cover_url}]}` máx. 8, só acervo.
    - `GET /books/surprise` `books.surprise` → redirect para livro aleatório (ou `books.index` com toast se vazio).
    - `GET /books/lookup?isbn=` `books.lookup` (auth, verified, throttle 20/min usuário, JSON) → `ExternalBook::toArray()` + `category_slug` ou 404.
    - `POST /books/import/{volumeId}` `books.import` (auth, verified, throttle) → `ImportGoogleBook::handle(User, string $volumeId): Book` (autor achado por nome na conta ou criado; categoria via `CategoryMatcher`; capa salva como URL externa em `cover_path` com prefixo `external:`), redirect `books.edit` com toast.
    - `GET /books/{book}` `books.show` (`whereNumber`) → props `book`, `moreFromAuthor` (6), `sameCategory` (6).
    - `GET /books/{volumeId}` `books.external` (`where('volumeId','[A-Za-z0-9_-]{8,20}')`) → props `book` (ExternalBook) ou 404.
    - `GET /books/{book}/download` `books.download` (throttle 20/min IP) → `FileStore::downloadResponse`; 404 sem PDF.
    - `GET /cep/{cep}` `cep.show` (`[0-9]{5}-?[0-9]{3}`, throttle 10/min IP) → `Address` JSON; 404 `{message:'CEP não encontrado.'}`; 503 `{message:'Serviço de CEP indisponível.'}`.
    - `GET /authors` / `GET /authors/{author}` públicos.

- [ ] **Step 1: Testes**
    - `test_catalog_filters_by_category_and_caps_per_page` (`per_page=1000` → erro de validação/redirect; `category=romance` só romance).
    - `test_search_escapes_like_wildcards` (`query=%` não retorna todos).
    - `test_search_by_hyphenated_isbn_finds_book`.
    - `test_search_shows_local_results_when_google_is_down` (fake 503 → `google_unavailable === true`, `local` preenchido, status 200).
    - `test_non_numeric_book_id_renders_google_volume` e `test_unknown_volume_returns_404`.
    - `test_download_streams_pdf_and_404_without_file`.
    - `test_cep_endpoint_returns_json_and_throttles` (11ª chamada → 429).
    - `test_import_creates_book_owned_by_user`.
- [ ] **Step 2–4:** FAIL → implementar → PASS.
- [ ] **Step 5:** Commit `feat: catálogo, busca combinada e endpoints mantidos`.

### Task 8: Endurecimento (cabeçalhos, sessão, dados compartilhados)

**Files:** Create `app/Http/Middleware/SecurityHeaders.php`; Modify `bootstrap/app.php`, `app/Providers/AppServiceProvider.php`, `app/Http/Middleware/HandleInertiaRequests.php`, `config/session.php`, `resources/views/app.blade.php`; Test `tests/Feature/Security/{HeadersTest,SharedPropsTest}.php`

**Interfaces:**

- Produces: CSP `default-src 'self'; script-src 'self' 'nonce-{n}'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://books.google.com https://*.googleusercontent.com {S3_HOST}; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'` (em `local`, liberar o host do Vite dev); `Vite::useCspNonce()`; `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, HSTS `max-age=31536000; includeSubDomains` só em produção. `Model::shouldBeStrict(!production)`, `Password::defaults` (Global Constraints), `URL::forceHttps` em produção, `SESSION_SECURE_COOKIE=true` e `SESSION_ENCRYPT=true` no `.env.example` de produção. Shared props: `auth.user` = `{id, name, email, email_verified}` (nunca o model inteiro), `toast`.

- [ ] **Step 1: Testes** — `test_security_headers_present`, `test_csp_script_src_has_nonce_and_no_unsafe_inline`, `test_hsts_only_in_production`, `test_shared_user_does_not_expose_hidden_fields` (sem `two_factor_secret`, sem `created_at`).
- [ ] **Step 2–4:** FAIL → implementar → PASS. **Step 5:** Commit `feat: cabeçalhos de segurança, CSP com nonce e props mínimas`.

### Task 9: Design system e layouts

**Files:** Modify `resources/css/app.css`, `vite.config.ts` (remove `bunny`), `resources/js/app.tsx`, `resources/js/components/ui/button.tsx` (variantes `sun`, `ink`, `ghost`), `package.json` (+ `@fontsource-variable/bricolage-grotesque`, `@fontsource-variable/instrument-sans`, `motion`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`); Create `layouts/{public-layout,dashboard-layout}.tsx`, `components/brand/{logo,illustrations}.tsx`, `hooks/use-reduced-motion.ts`, `resources/js/test/setup.ts`, `types/models.ts`; Test `components/layout/public-layout.test.tsx`

**Interfaces:**

- Produces: tokens Tailwind `--color-ink|grape|sun|coral|mint|paper` (+ variantes dark), `--font-display`, `--font-sans`; `PublicLayout({children})` com header (logo, Catálogo, Autores, gatilho ⌘K, tema, Entrar/Painel) e rodapé tinta; `DashboardLayout` (sidebar do kit recolorida); `useReducedMotion(): boolean`; tipos `Book`, `Author`, `Category`, `ExternalBook`, `Paginated<T>`, `Toast` espelhando os Resources da Task 6. Layout escolhido em `app.tsx`: `auth/*` → AuthLayout restilizado, `dashboard|books/form|authors/form|settings/*` → DashboardLayout, resto → PublicLayout.
- [ ] **Step 1: Teste** `renders skip link and main landmark` (link "Pular para o conteúdo" foca `#conteudo`).
- [ ] **Step 2–4:** `npx vp test` FAIL → implementar → PASS; `npm run types:check` OK.
- [ ] **Step 5:** Commit `feat: design system (paleta, tipografia, layouts)`.

### Task 10: Componentes e hooks compartilhados

**Files:** Create os componentes `books/{book-cover,book-card,book-grid}`, `catalog/{carousel,category-pills,category-sidebar,count-up,faq}`, hooks `use-debounce`, `use-shelf`, libs `masks`, `cover-palette`, `http` + testes ao lado.

**Interfaces:**

- Produces: `useDebounce<T>(value: T, ms = 300): T`; `useShelf(): {items: ShelfItem[], has(id), toggle(item), clear()}` (chave `gl:estante:v1`, tolera JSON corrompido, sincroniza entre abas via `storage`); `coverPalette(title: string): {from: string; to: string; text: string}` (determinístico); `maskIsbn(v)`, `maskCep(v)`; `getJson<T>(url, {signal})` (envia `Accept: application/json`, `X-Requested-With`); `<BookCover book size tilt />` (imagem com `onError` → capa gerada; inclinação 3D só com mouse e sem reduced motion); `<Carousel label>` (scroll-snap, botões anterior/próximo desabilitados nas pontas, setas do teclado); `<CountUp to />` (valor final direto com reduced motion); `<Faq items />` (Radix Collapsible, `aria-expanded`).
- [ ] **Step 1: Testes** — `useDebounce emits after delay`; `useShelf persists, toggles and survives corrupted storage`; `coverPalette is deterministic`; `maskIsbn('9780306406157') === '978-0-306-40615-7'`, `maskCep('29010000') === '29010-000'`; `BookCover falls back to generated cover on image error`; `Carousel disables previous button at start`; `CountUp shows final value with reduced motion`.
- [ ] **Step 2–4:** FAIL → implementar → PASS. **Step 5:** Commit `feat: componentes de catálogo, capa gerada, estante e carrossel`.

### Task 11: Páginas públicas e interações

**Files:** Create `pages/home.tsx`, `pages/books/{index,show,external,search}.tsx`, `pages/authors/{index,show}.tsx`, `pages/errors/error.tsx`, `components/search/command-palette.tsx`, `components/shelf/shelf-drawer.tsx`; Modify `bootstrap/app.php` (render Inertia `errors/error` para 403/404/419/429/500/503 fora de `local`); Test `command-palette.test.tsx`, `shelf-drawer.test.tsx`

**Interfaces:**

- Consumes: props da Task 7, componentes da Task 10.
- Produces: Início conforme rascunho do spec §5.5 (hero roxo com busca e pilha de capas, pílulas, Destaques, Recentes, faixa de números, "Por que usar" em 3 cards sol/coral/menta, FAQ); Catálogo com sidebar agrupada (gaveta `Sheet` no mobile) e "Carregar mais" (`router.reload({only:['books'], data:{page}})` concatenando); Livro com capa tilt, chips, "ler mais", baixar, estante, compartilhar (`navigator.share` → fallback copiar link + toast); Busca com abas "No acervo"/"No Google Books" e aviso quando `google_unavailable`; botão "Me surpreenda" (embaralha 3 capas por 600 ms, depois `books.surprise`). `CommandPalette`: abre com Ctrl/⌘+K ou clique, debounce 250 ms, `AbortController` cancela a anterior, ↑/↓/Enter, Esc fecha, última linha "Buscar “q” no Google Books" → `books.search`.
- [ ] **Step 1: Testes** — `opens with ctrl+k and focuses input`; `aborts stale request and shows latest results`; `arrow keys move selection and enter visits book`; `shelf drawer lists saved books and removes one`.
- [ ] **Step 2–4:** FAIL → implementar → PASS.
- [ ] **Step 5:** Commit `feat: páginas públicas, paleta de comando e estante`.

### Task 12: Painel e formulários

**Files:** Create `pages/dashboard.tsx` (substitui o do kit), `pages/books/form.tsx`, `pages/authors/form.tsx`, `components/books/{book-form,isbn-lookup}.tsx`, `components/forms/{dropzone,cep-fields}.tsx`, `hooks/use-cep.ts`; Test `isbn-lookup.test.tsx`, `dropzone.test.tsx`, `use-cep.test.ts`

**Interfaces:**

- Consumes: rotas `books.lookup`, `cep.show`, `books.store|update` (Wayfinder `form` variants), Resources.
- Produces: `useCep(): {lookup(cep): Promise<Address | null>, status: 'idle'|'loading'|'found'|'not_found'|'error'}`; `<Dropzone accept maxBytes onFile preview />` (arrastar/soltar e clique, valida tipo/tamanho no cliente com mensagem, prévia de imagem ou nome+tamanho do PDF, botão remover); `<IsbnLookup onFound(ExternalBook) />` (máscara, botão "Buscar no Google Books", preenche título/editora/ano/páginas/sinopse/categoria e mostra a capa sugerida); formulários com `useForm` do Inertia, erros por campo, `progress` de upload, diálogo de confirmação de exclusão; confete (`motion`, ≤ 1,2 s, pulado com reduced motion) quando `stats.books` passa de 0 para 1.
- [ ] **Step 1: Testes** — `isbn lookup fills fields from response`; `isbn lookup shows message on 404`; `dropzone rejects wrong type and oversized file`; `useCep returns not_found on 404`.
- [ ] **Step 2–4:** FAIL → implementar → PASS.
- [ ] **Step 5:** Commit `feat: painel da editora e formulários interativos`.

### Task 13: Demo, Docker, CI e README

**Files:** Create `database/seeders/DemoSeeder.php`, `Dockerfile` (multi-stage: `node:22` build de assets → `php:8.4-fpm` com `pdo_mysql`, `intl`, `zip`, `gd`, opcache, usuário não-root), `docker-compose.yml` (`app`, `web` nginx:alpine porta `8080`, `db` mysql:8.4 sem `ports`, `healthcheck`, credenciais do `.env`), `docker/nginx/default.conf` (`client_max_body_size 25m`, bloqueia dotfiles), `docker/php/php.ini` (`upload_max_filesize=22M`, `post_max_size=25M`, `expose_php=Off`), `.github/workflows/tests.yml` (kit + `composer audit` + `npm audit --omit=dev --audit-level=high` + `npx vp test`), `.github/dependabot.yml` (composer, npm, actions), `README.md`; Modify `database/seeders/DatabaseSeeder.php`

- **Interfaces:** `php artisan migrate --seed` cria categorias, usuário demo (Global Constraints), 15 autores e 40 livros fictícios (sem capa → capas geradas).
- [ ] **Step 1: Teste** `test_demo_seeder_creates_browsable_catalog` (40 livros, usuário demo verificado).
- [ ] **Step 2–4:** FAIL → implementar → PASS; `docker compose config` válido.
- [ ] **Step 5:** README PT-BR: o que é, screenshots (Task 14), como rodar (Docker e local), arquitetura, decisões de segurança, testes, histórico v1→v2. Commit `chore: dados demo, Docker, CI e README`.

### Task 14: Verificação final

- [ ] **Step 1:** Clone limpo → `composer setup` → `php artisan migrate --seed` → `composer run dev`: Início, catálogo, livro, busca (com e sem Google), login demo, criar/editar/excluir livro e autor, CEP, download.
- [ ] **Step 2:** `composer ci:check` + `npx vp test` + `composer audit` + `npm audit` — tudo verde.
- [ ] **Step 3:** Revisão de acessibilidade (skill a11y-enforcer) nas páginas e contraste da paleta; corrigir achados.
- [ ] **Step 4:** Screenshots (claro/escuro, desktop/mobile) com Playwright para o README.
- [ ] **Step 5:** Commit final e push da branch `renovacao-2026` (ou zip, se o GitHub não estiver conectado).
