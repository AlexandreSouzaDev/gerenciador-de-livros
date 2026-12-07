# Gerenciador de Livros

[![Testes](https://github.com/AlexandreSouzaDev/gerenciador-de-livros/actions/workflows/tests.yml/badge.svg)](https://github.com/AlexandreSouzaDev/gerenciador-de-livros/actions/workflows/tests.yml)
[![Demo](https://github.com/AlexandreSouzaDev/gerenciador-de-livros/actions/workflows/pages.yml/badge.svg)](https://alexandresouzadev.github.io/gerenciador-de-livros/)
![PHP 8.3+](https://img.shields.io/badge/PHP-8.3%2B-777BB4?logo=php&logoColor=white)
![Laravel 13](https://img.shields.io/badge/Laravel-13-FF2D20?logo=laravel&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)

Catálogo de livros para editoras independentes. Qualquer pessoa explora o acervo, busca por título, autor ou ISBN (no acervo e no Google Books) e baixa os PDFs liberados. Editoras cadastradas publicam livros e autores, e o ISBN preenche o formulário sozinho.

O projeto começou em 2024 como teste técnico para uma vaga Full Stack PHP Júnior. Em 2026 foi reconstruído com Laravel 13, Inertia, React e TypeScript, com foco em segurança, arquitetura e interface, mantendo as rotas e integrações da primeira versão.

**[Abrir a demonstração online](https://alexandresouzadev.github.io/gerenciador-de-livros/)**: as telas reais com dados de exemplo, sem instalar nada.
**[Assistir ao vídeo de apresentação (2 min)](https://alexandresouzadev.github.io/gerenciador-de-livros/apresentacao.mp4)**
**[Ler o documento de apresentação](docs/APRESENTACAO.md)**: pitch, roteiro de demonstração e perguntas de entrevista.

[![Vídeo de apresentação: busca com Ctrl+K e publicação de livro pelo ISBN](docs/video/preview.webp)](https://alexandresouzadev.github.io/gerenciador-de-livros/apresentacao.mp4)

<sub>Clique na animação para ver o vídeo completo. O arquivo também está em [`docs/video/apresentacao.mp4`](docs/video/apresentacao.mp4).</sub>

## Sumário

- [Telas](#telas)
- [O que dá para fazer](#o-que-dá-para-fazer)
- [Stack](#stack)
- [Arquitetura](#arquitetura)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Segurança](#segurança)
- [Rotas e API](#rotas-e-api)
- [Como rodar](#como-rodar)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Testes e qualidade](#testes-e-qualidade)
- [CI/CD](#cicd)
- [Decisões técnicas](#decisões-técnicas)
- [Problemas comuns](#problemas-comuns)
- [Próximos passos](#próximos-passos)
- [Histórico](#histórico)

## Telas

![Página inicial](docs/screenshots/inicio.webp)

| Catálogo                                                     | Página do livro                                     |
| ------------------------------------------------------------ | --------------------------------------------------- |
| ![Catálogo com categorias](docs/screenshots/catalogo.webp)   | ![Página do livro](docs/screenshots/livro.webp)     |
| **Publicar livro (o ISBN preenche o formulário)**            | **Painel da editora**                               |
| ![Formulário de livro](docs/screenshots/publicar-livro.webp) | ![Painel](docs/screenshots/painel.webp)             |
| **Busca no acervo e no Google Books**                        | **Tema escuro**                                     |
| ![Busca](docs/screenshots/busca.webp)                        | ![Tema escuro](docs/screenshots/inicio-escuro.webp) |

<p align="center"><img src="docs/screenshots/celular.webp" alt="Versão para celular" width="260"></p>

> As imagens mostram o acervo de demonstração (`php artisan migrate --seed`). Livros sem capa ganham uma capa gerada a partir do título.

## O que dá para fazer

**Leitores (sem conta)**

- Explorar o catálogo por categoria, com ordenação (recentes, título, ano) e "carregar mais".
- Buscar com <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>K</kbd> (ou <kbd>/</kbd>): resultados ao vivo do acervo e navegação pelo teclado.
- Ver resultados do Google Books na mesma busca. Eles chegam depois, sem travar a página (Inertia deferred props).
- Abrir um livro, baixar o PDF, compartilhar e guardar na **Minha estante**, que fica salva no navegador.
- Clicar em **Me surpreenda** para cair num livro aleatório.
- Usar tema claro ou escuro. A escolha fica salva e as animações respeitam `prefers-reduced-motion`.

**Editoras (com conta e e-mail confirmado)**

- Publicar um livro digitando só o ISBN: título, editora, ano, páginas, sinopse, categoria e capa vêm do Google Books.
- Importar um volume do Google Books direto para o acervo. O autor é criado se ainda não existir.
- Cadastrar autores com foto e endereço preenchido pelo CEP (BrasilAPI).
- Enviar capa e PDF arrastando os arquivos, com prévia ao vivo de como o livro vai aparecer no catálogo.
- Editar e excluir só o que é seu.
- Entrar com limite de tentativas, verificação em duas etapas e chaves de acesso (passkeys).

## Stack

| Camada      | Tecnologia                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------- |
| Back-end    | PHP 8.3+, Laravel 13, Fortify (autenticação), Inertia (servidor)                             |
| Front-end   | React 19, TypeScript, Inertia 3, Wayfinder (rotas tipadas), Tailwind CSS 4, Radix UI, Motion |
| Dados       | MySQL 8.4 (Docker) ou SQLite (local e testes)                                                |
| Integrações | Google Books API, BrasilAPI (CEP), AWS S3 (opcional)                                         |
| Qualidade   | PHPUnit 12, Vitest + Testing Library, Larastan nível 7, Pint, Oxlint/Oxfmt                   |
| Entrega     | Docker (PHP-FPM + Nginx + MySQL), GitHub Actions, Dependabot, GitHub Pages (demo)            |

## Arquitetura

```
Request ─▶ Rota ─▶ Controller (fino) ─▶ Form Request (validação + autorização)
                                     └▶ Action (regra de negócio, transação, arquivos)
                                           ├▶ Models + Policies (dono de cada livro/autor)
                                           ├▶ FileStore (discos "covers" público e "books" privado)
                                           └▶ Clientes HTTP (GoogleBooksClient, CepClient) ─▶ DTOs
Controller ─▶ API Resources ─▶ Inertia ─▶ página React (tipos em resources/js/types/models.ts)
```

| Camada            | Onde                               | Responsabilidade                                                                                |
| ----------------- | ---------------------------------- | ----------------------------------------------------------------------------------------------- |
| Controllers       | `app/Http/Controllers`             | Recebem a requisição e devolvem página, redirect ou JSON. Não têm regra de negócio.             |
| Form Requests     | `app/Http/Requests`                | Validam e normalizam a entrada (ISBN em qualquer formato vira ISBN-13) e checam permissão.      |
| Actions           | `app/Actions`                      | Um caso de uso por classe: `CreateBook`, `UpdateBook`, `DeleteBook`, `ImportGoogleBook` etc.    |
| Policies          | `app/Policies`                     | Só o dono edita. O autor escolhido no livro também precisa ser do dono.                         |
| API Resources     | `app/Http/Resources`               | Contrato com o React: só os campos listados saem do servidor.                                   |
| Clientes externos | `app/Services`                     | Timeout de 5 s, 2 novas tentativas, cache e logs sem URL nem chave. Devolvem DTOs (`app/Data`). |
| Arquivos          | `app/Services/Files/FileStore.php` | Capas no disco público, PDFs no disco privado. Local ou S3 pela variável `MEDIA_DRIVER`.        |
| Front-end         | `resources/js`                     | Páginas por rota, componentes pequenos e hooks testados (`useShelf`, `useCep`, `useDebounce`).  |

**Exemplo: publicar um livro**

1. `POST /books` chega ao `BookController@store`.
2. `StoreBookRequest` exige login e e-mail confirmado, normaliza o ISBN, valida capa e PDF e confere se o autor pertence à editora.
3. `CreateBook` abre uma transação, grava os arquivos pelo `FileStore` e cria o livro com `user_id` da editora. Se algo falhar, os arquivos enviados são apagados.
4. O controller redireciona com uma mensagem de sucesso, e o React mostra a comemoração.

O raciocínio completo está em [`docs/design/2026-12-06-renovacao.md`](docs/design/2026-12-06-renovacao.md) e o plano de implementação em [`docs/design/2026-12-06-plano-de-implementacao.md`](docs/design/2026-12-06-plano-de-implementacao.md).

## Estrutura de pastas

```
app/
├── Actions/          casos de uso (Books, Authors, Account, Fortify)
├── Data/             DTOs imutáveis (ExternalBook, Address)
├── Http/
│   ├── Controllers/  controllers finos
│   ├── Middleware/   SecurityHeaders (CSP com nonce, HSTS) e HandleInertiaRequests
│   ├── Requests/     validação + autorização
│   └── Resources/    contrato com o front (BookResource, AuthorResource, Paginated)
├── Models/           Book, Author, Category, User
├── Policies/         BookPolicy, AuthorPolicy
├── Rules/            ValidIsbn
├── Services/         GoogleBooks, BrasilApi, Catalog, Files
└── Support/          Isbn (normaliza e formata), Like (escapa curingas)
config/catalog.php    29 categorias em 3 grupos e mapa das categorias do Google
database/             migrations, factories e seeders (DemoSeeder com 40 livros)
resources/js/
├── pages/            uma página React por rota
├── components/       books, catalog, search, shelf, forms, layout, ui
├── hooks/            useShelf, useCep, useDebounce, useAppearance…
├── lib/              máscaras, paleta de capas, http
└── types/            tipos dos dados que vêm do Laravel
demo/                 demonstração estática para o GitHub Pages
docker/               php.ini, entrypoint e Nginx
docs/                 design, plano, screenshots, vídeo e telas da v1
tests/                Feature e Unit (PHPUnit); testes do front ficam ao lado dos componentes
```

## Segurança

O que a versão 1 tinha de problema e como ficou:

| Antes (2024)                                             | Agora                                                                                   |
| -------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Qualquer visitante criava, editava e apagava livros      | Login + e-mail confirmado para publicar; Policies por dono                              |
| `verify => false` nas chamadas HTTP                      | TLS sempre verificado                                                                   |
| Mensagem de erro podia carregar a URL com a chave da API | Erros externos viram mensagem genérica; logs sem URL nem chave                          |
| Login sem limite e sem regenerar sessão                  | Fortify: 5 tentativas/min, sessão regenerada, 2FA e passkeys                            |
| `?limit=` sem teto                                       | `per_page` só aceita 12, 24 ou 48; busca validada (2 a 120 caracteres)                  |
| PDFs públicos no bucket                                  | Disco privado; download por rota com limite de requisições e URL temporária             |
| Sem cabeçalhos de segurança                              | CSP com nonce, `frame-ancestors 'none'`, `nosniff`, `Referrer-Policy`, HSTS em produção |
| Bootstrap e jQuery via CDN                               | Tudo empacotado pelo Vite, fontes auto-hospedadas                                       |
| Senha `123` e MySQL exposto no Docker                    | Segredos obrigatórios via `.env`, banco sem porta pública, container sem root           |
| Laravel 10 e PHP 8.1 sem suporte                         | Laravel 13 e PHP 8.3+; `composer audit`, `npm audit` e Dependabot no CI                 |

**Limites de requisição**

| Nome          | Limite                  | Onde                        |
| ------------- | ----------------------- | --------------------------- |
| `login`       | 5 por minuto            | Login (Fortify)             |
| `suggestions` | 30 por minuto por IP    | Paleta de busca             |
| `cep`         | 10 por minuto por IP    | Consulta de CEP             |
| `downloads`   | 20 por minuto por IP    | Download de PDF             |
| `google`      | 20 por minuto por conta | Busca por ISBN e importação |

Também: `Model::shouldBeStrict()` fora de produção, buscas `LIKE` com curingas escapados, uploads validados por tipo real, tamanho e dimensões, nomes de arquivo aleatórios, senhas com mínimo de 10 caracteres com letras e números, e o usuário compartilhado com o front sem campos sensíveis. Ao excluir a conta, livros, autores e arquivos da editora são apagados junto.

> Atrás de um proxy reverso em produção (load balancer, Cloudflare), defina `TRUSTED_PROXIES` para que o limite de requisições use o IP real de quem acessa.

## Rotas e API

**Mantidas da versão 1**

| Método e rota                        | O que faz                                                                    |
| ------------------------------------ | ---------------------------------------------------------------------------- |
| `GET /books`                         | Catálogo (`?category=`, `?sort=recent\|title\|year`, `?per_page=12\|24\|48`) |
| `GET /books/{id}`                    | Livro do acervo; se o id não for numérico, mostra o volume do Google Books   |
| `GET /books/search?query=`           | Busca por título, autor ou ISBN no acervo + Google Books                     |
| `GET /books/{id}/download`           | Download do PDF (limite de 20 por minuto)                                    |
| `GET /cep/{cep}`                     | Endereço pela BrasilAPI em JSON (404 se não existir, 503 se o serviço cair)  |
| `POST/PUT/DELETE /books`, `/authors` | Cadastro, edição e exclusão (agora exigem login e respeitam o dono)          |

**Novas**

| Método e rota                   | O que faz                                                           |
| ------------------------------- | ------------------------------------------------------------------- |
| `GET /books/suggestions?q=`     | Sugestões da paleta de busca (JSON)                                 |
| `GET /books/lookup?isbn=`       | Dados do Google Books para preencher o formulário (JSON, com login) |
| `POST /books/import/{volumeId}` | Importa um volume do Google Books para o acervo                     |
| `GET /books/surprise`           | Redireciona para um livro aleatório                                 |
| `GET /dashboard`                | Painel da editora                                                   |

Exemplo de resposta de `GET /cep/29010002`:

```json
{
    "cep": "29010002",
    "street": "Avenida Jerônimo Monteiro",
    "neighborhood": "Centro",
    "city": "Vitória",
    "state": "ES"
}
```

## Como rodar

### Local (SQLite, só PHP e Node)

Requisitos: PHP 8.3+ (com `pdo_sqlite`, `gd` e `fileinfo`), Composer 2 e Node 22.

```bash
git clone https://github.com/AlexandreSouzaDev/gerenciador-de-livros.git
cd gerenciador-de-livros
composer setup      # instala dependências, cria o .env e o banco SQLite, roda migrations + demonstração e compila o front
composer run dev    # servidor, fila, logs e Vite juntos
```

Abra http://localhost:8000 e entre com **demo@gerenciador.test** / **gerenciador2026**. Essa conta de demonstração só existe fora de produção.

E-mails (confirmação de conta, redefinição de senha) vão para `storage/logs/laravel.log`, porque `MAIL_MAILER=log`.

<details>
<summary>Passo a passo manual (sem <code>composer setup</code>)</summary>

```bash
composer install
cp .env.example .env            # no Windows: copy .env.example .env
php artisan key:generate
php artisan migrate --seed      # cria database/database.sqlite se não existir
php artisan storage:link
npm ci
npm run build
php artisan serve
```

</details>

### Docker (PHP-FPM + Nginx + MySQL 8.4)

```bash
cp .env.example .env
# no .env: defina DB_PASSWORD e DB_ROOT_PASSWORD e gere a chave da aplicação:
sed -i "s|^APP_KEY=.*|APP_KEY=base64:$(openssl rand -base64 32)|" .env
SEED_DEMO=true docker compose up -d --build
```

Acesse http://localhost:8080. O container roda as migrations ao subir, e `SEED_DEMO=true` carrega o acervo de demonstração.

No PowerShell, troque a linha do `sed` por `php artisan key:generate` (com PHP instalado) ou cole a chave à mão, e use `$env:SEED_DEMO="true"; docker compose up -d --build`.

### Demonstração estática (GitHub Pages)

A pasta [`demo/`](demo) monta as mesmas telas React com o Inertia simulado no navegador e os dados do `DemoSeeder` (`demo/src/fixtures.json`). Ela mostra a interface sem servidor; login, gravações e uploads só exibem um aviso.

```bash
php artisan wayfinder:generate --with-form   # rotas tipadas usadas pelas telas
npm run demo:dev                             # http://localhost:5173
npm run demo:build                           # gera demo/dist
```

## Variáveis de ambiente

As principais. A lista completa está em [`.env.example`](.env.example).

| Variável               | Padrão                  | Para quê                                                         |
| ---------------------- | ----------------------- | ---------------------------------------------------------------- |
| `APP_KEY`              | (vazio)                 | Chave de criptografia. Gere com `php artisan key:generate`.      |
| `APP_URL`              | `http://localhost:8000` | URL usada em links e e-mails                                     |
| `DB_CONNECTION`        | `sqlite`                | `mysql` no Docker                                                |
| `MEDIA_DRIVER`         | `local`                 | `s3` para guardar capas e PDFs no S3 (preencha `AWS_*`)          |
| `GOOGLE_BOOKS_API_KEY` | (vazio)                 | Opcional: cota maior no Google Books                             |
| `TRUSTED_PROXIES`      | (vazio)                 | IPs do proxy reverso, para o limite de requisições ver o IP real |
| `MAIL_MAILER`          | `log`                   | Troque por `smtp` para enviar e-mails de verdade                 |
| `SEED_DEMO` (Docker)   | `false`                 | Carrega o acervo de demonstração ao subir o container            |

## Testes e qualidade

```bash
composer ci:check   # tudo: lint e formatação do front, tipos TS, testes React, Pint, Larastan e testes PHP
npm run test:js     # só os testes do front (Vitest)
php artisan test    # só os testes do Laravel
```

| Suíte                            | O que cobre                                                                                       |
| -------------------------------- | ------------------------------------------------------------------------------------------------- |
| `tests/Feature/Books`, `Authors` | Criar, editar, excluir e importar; permissões por dono; uploads grandes ou com tipo errado        |
| `tests/Feature/Catalog`          | Filtros, ordenação, `per_page` fora da lista, busca com curingas, download e CEP com limite (429) |
| `tests/Feature/External`         | Google Books e BrasilAPI simulados com `Http::fake`: sucesso, 404, timeout, serviço fora do ar    |
| `tests/Feature/Security`         | Cabeçalhos (CSP, HSTS), Policies e campos sensíveis fora das respostas                            |
| `tests/Feature/Files`            | Discos público e privado e limpeza de arquivos ao excluir                                         |
| `tests/Feature/Auth`, `Settings` | Login com limite, e-mail, 2FA, senha e exclusão da conta com todo o conteúdo                      |
| `tests/Unit`                     | `Isbn` (ISBN-10 para ISBN-13, dígito verificador), `Like`, `ExternalBook`                         |
| `resources/js/**/*.test.tsx`     | Paleta de busca, estante, upload, CEP, ISBN, máscaras e tema (45 testes)                          |

## CI/CD

| Workflow                                   | Quando roda              | O que faz                                                                    |
| ------------------------------------------ | ------------------------ | ---------------------------------------------------------------------------- |
| [`tests.yml`](.github/workflows/tests.yml) | Push e pull request      | `composer ci:check` + auditoria de segurança (`composer audit`, `npm audit`) |
| [`pages.yml`](.github/workflows/pages.yml) | Push na `main` ou manual | Compila a demonstração e publica no GitHub Pages junto com o vídeo           |
| [`dependabot.yml`](.github/dependabot.yml) | Toda semana              | Abre PRs de atualização para Composer, npm e GitHub Actions                  |

Para ativar o Pages: Settings → Pages → Source → **GitHub Actions**.

## Decisões técnicas

| Decisão                                    | Por quê                                                                                                             |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| Inertia + React em vez de SPA com API REST | Mantém rotas, validação e autenticação no Laravel, sem CORS nem tokens no navegador, com a interatividade do React. |
| Actions em vez de Services genéricos       | Um caso de uso por classe é fácil de achar, testar e reutilizar (ex.: `ImportGoogleBook` usa `CreateBook`).         |
| API Resources como contrato                | Evita vazar colunas do banco para o front e deixa os tipos TypeScript estáveis.                                     |
| Wayfinder                                  | Rotas do Laravel viram funções TypeScript: mudar uma rota quebra a compilação, não a tela.                          |
| ISBN guardado como ISBN-13                 | Busca e unicidade funcionam igual para quem digita com ou sem hífen, ISBN-10 ou ISBN-13.                            |
| PDFs em disco privado                      | O download passa pela rota, que conta acessos e aplica limite; o arquivo nunca fica exposto por URL fixa.           |
| SQLite local, MySQL no Docker              | Quem clona roda em um comando; o Docker reproduz o ambiente de produção.                                            |
| Demo estática separada                     | O GitHub Pages não roda PHP. A demo reaproveita as mesmas telas com dados fixos, sem duplicar componentes.          |

## Problemas comuns

| Sintoma                            | Solução                                                                             |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| `Vite manifest not found`          | Rode `npm run build` ou deixe `composer run dev` aberto.                            |
| Capas enviadas não aparecem        | Rode `php artisan storage:link`.                                                    |
| Busca no Google Books sempre vazia | Verifique a internet do servidor; com muitas buscas, defina `GOOGLE_BOOKS_API_KEY`. |
| `could not find driver` (SQLite)   | Ative `extension=pdo_sqlite` no `php.ini`.                                          |
| Página em branco na demo local     | Rode `php artisan wayfinder:generate --with-form` antes de `npm run demo:dev`.      |
| Erro de chave no Docker            | Preencha `APP_KEY`, `DB_PASSWORD` e `DB_ROOT_PASSWORD` no `.env`.                   |

## Próximos passos

- Busca em texto completo (Meilisearch via Laravel Scout) quando o acervo crescer.
- Leitor de PDF no navegador, sem precisar baixar.
- Estatísticas de downloads no painel da editora.
- Testes de ponta a ponta com Playwright.

## Histórico

- **v1 (2024)**: teste técnico em Laravel 10, Blade e Bootstrap. As telas antigas estão em [`docs/legacy`](docs/legacy).
- **v2 (2026)**: reconstrução completa descrita acima.

---

Feito por **Alexandre de Souza Moreira**: [LinkedIn](https://www.linkedin.com/in/alexandresouzadev07) · [Portfólio](https://alexandresouzadev.github.io/portfolio/) · [GitHub](https://github.com/AlexandreSouzaDev)
