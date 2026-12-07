# Renovação do Gerenciador de Livros — Design

Data: 2026-12-06 · Status: **aprovado** em 2026-12-06, com duas condições do Alexandre:

1. **O projeto precisa rodar corretamente** — critério de pronto: `composer install`,
   `npm ci`, `php artisan migrate --seed`, `composer run dev` e `docker compose up` funcionam
   a partir de um clone limpo, e toda a suíte de testes passa.
2. **Manter a API que já existe** — as integrações Google Books, BrasilAPI (CEP) e AWS S3
   continuam, e os endpoints atuais mantêm o endereço e o comportamento:
   `GET /books`, `GET /books/{id}` (livro local ou, se não existir, volume do Google Books),
   `GET /books/search?query=` (título, ISBN ou autor; acervo + Google Books),
   `GET /books/{id}/download`, `GET /cep/{cep}` (JSON) e os recursos `/books` e `/authors`
   (criar/editar/apagar agora exigem login e respeitam o dono).

## 1. Intenção

O Gerenciador de Livros nasceu em 2024 como teste técnico para uma vaga Full Stack PHP Júnior.
Agora ele vira **projeto de portfólio**: precisa continuar atualizado e ser apresentado em
entrevistas. Quem abrir o repositório ou a aplicação deve sair pensando: _"esse dev sabe Laravel
de verdade, escreve React limpo, leva segurança a sério e tem olho para interface"_.

O pedido: atualizar a segurança, modernizar o front-end, adicionar interações com React/JS que
deixem o uso divertido, usando **dLivros** (catálogo limpo, vitrine de capas, categorias na
lateral) e **BibliON** (cores fortes, blocos grandes, carrosséis, contadores, FAQ) como
referência — com boas práticas de UI e de programação.

## 2. Estado atual (o que foi encontrado)

- Laravel 10 + PHP 8.1 — **ambos sem correções de segurança** (Laravel 10 até fev/2025,
  PHP 8.1 até dez/2025). Laravel 13 (mar/2026, PHP 8.3+) é a versão com suporte.
- Blade + Bootstrap 5 **alpha** via CDN, jQuery via CDN, sem SRI. Login sem layout.
- **Falhas de segurança:**
    - CRUD de livros e autores **sem autenticação**: qualquer visitante cria, edita e apaga.
    - Sem dono: o README promete "editora gerencia os próprios livros", mas não existe `user_id`.
    - `verify => false` / `withoutVerifying()` nas chamadas ao Google Books e BrasilAPI (MITM).
    - Mensagem de exceção do Guzzle (com a URL e a `key=` da API) repassada ao usuário.
    - Login sem rate limit e sem `session()->regenerate()`; logout sem invalidar sessão.
    - `?limit=` sem teto na listagem (DoS barato); `query` de busca sem validação.
    - `env()` fora de `config/` (quebra com `config:cache`).
    - docker-compose com senha `123` do MySQL e porta 3306 publicada; MySQL 5.7 (EOL).
    - Sem cabeçalhos de segurança (CSP, frame-ancestors, etc.).
    - PDFs públicos no S3; arquivos não são apagados ao excluir livro.
- **Bugs:** `cep` fora do `$fillable` de Author; update de autor salva foto no disco local e
  create no S3; `showByIsbn` grava `author_id = null` numa FK obrigatória; colunas órfãs em
  `books` (`image_name`, endereço, `description`); `vendor/` versionado; README aponta para
  `XANDRAO/gerenciador-de-livros`; PHP 8.2 no README vs `^8.1` no composer.

## 3. Objetivos, não-objetivos e antiobjetivos

**Objetivos**

1. Stack com suporte: Laravel 13, PHP 8.3+, Inertia + React 19 + TypeScript, Tailwind v4, Vite.
2. Segurança: autenticação robusta, autorização por dono, validação forte, uploads seguros,
   cabeçalhos, rate limit, segredos fora do código, dependências auditadas no CI.
3. Interface moderna, original e acessível (WCAG AA), inspirada nas referências.
4. Interações divertidas que funcionam com teclado e respeitam `prefers-reduced-motion`.
5. Código que se defende em entrevista: camadas claras, testes, CI, README com decisões.
6. Roda sem conta AWS nem chave do Google (discos locais; Google Books funciona sem chave).

**Não-objetivos**: deploy/hospedagem, app mobile, pagamentos, leitor de PDF embutido,
internacionalização (só PT-BR), tempo real.

**Antiobjetivos** (falha mesmo se "funcionar"):

- Cara de template (Bootstrap padrão ou shadcn sem personalização).
- Copiar logo, nome, ilustrações ou textos do dLivros/BibliON.
- Animação que atrapalha leitura, teclado, leitor de tela ou desempenho (Lighthouse < 90).
- Projeto que não sobe em poucos comandos para quem clonar.
- Qualquer segredo commitado.

## 4. Abordagens consideradas

|         | Abordagem                                                                                                                | Troca                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| **A ✔** | **Inertia + React (TS)** — Laravel cuida de rotas, auth, validação e políticas; telas em React, navegação sem recarregar | Reescreve as 15 views; em troca, uma arquitetura só, segurança no servidor, padrão oficial do Laravel |
| B       | Blade + ilhas React                                                                                                      | Menos trabalho, mas duas formas de renderizar, recarga de página, arquitetura difícil de defender     |
| C       | API Sanctum + SPA React separado                                                                                         | Mostra API, mas dobra deploy e validação, CORS/cookies cross-site, exagero para o domínio             |

**Escolhida: A** (decisão do Alexandre em 2026-12-06).

## 5. Decisões de "como" (todas propostas por Claude, salvo a abordagem)

### 5.1 Base do projeto

- Recriar o projeto sobre o esqueleto do **Laravel 13 React Starter Kit** oficial (Inertia,
  React, TS, Tailwind, Fortify: login com rate limit, regeneração de sessão, reset de senha,
  verificação de e-mail, 2FA). _Motivo:_ não escrever autenticação na mão; é o padrão que o
  entrevistador conhece. O visual padrão do kit é totalmente substituído.
- Histórico Git preservado: trabalho na branch `renovacao-2026`, código antigo removido.
- **Migrations reescritas do zero** (sem dados de produção a preservar), já com o modelo correto.

### 5.2 Modelo de dados

```
users        id, name, email, password, 2FA… (kit)
categories   id, name, slug, group (literatura | tecnicos | outros), color
authors      id, user_id→users, name, slug, bio?, photo_path?,
             cep?, street?, city?, state?, country (default 'Brasil'), timestamps
books        id, user_id→users, author_id→authors, category_id→categories,
             title, slug (único), publisher, publication_year (smallint),
             pages (int unsigned), isbn (char 13, único, normalizado ISBN-13),
             synopsis?, cover_path?, pdf_path?, google_volume_id?, timestamps
```

Índices em todas as FKs, `isbn` e `slug` únicos, `(category_id, created_at)` para o catálogo.
Categorias seedadas com os grupos do dLivros (Literatura e Ficção, Técnicos e Acadêmicos, Outros).

### 5.3 Camadas no back-end

- **Controllers finos** → **Form Requests** (validação + `authorize()`) → **Actions**
  (`CreateBook`, `UpdateBook`, `DeleteBook`, `ImportGoogleBook`…) → Models.
- **Policies** (`BookPolicy`, `AuthorPolicy`): ver é público; criar exige login com e-mail
  verificado; editar/apagar só o dono. O autor escolhido no livro precisa ser do mesmo usuário.
- **Clientes HTTP** em `app/Services`: `GoogleBooksClient` e `CepClient` com timeout, retry,
  TLS ligado, cache (`Cache::remember`), DTOs tipados (`ExternalBook`, `Address`), chave só via
  `config/services.php`, erros logados sem URL/chave e mensagem genérica ao usuário.
- **Saída para o React via API Resources** (`BookResource`…): o front só recebe campos
  explícitos. Tipos TypeScript espelham os resources (`resources/js/types`).
- **Arquivos**: disco `covers` (público) e disco `books` (privado), S3 ou local via `.env`.
  Nomes aleatórios, validação por MIME real, tamanho e dimensões. Download do PDF por rota
  própria (throttle) → `temporaryUrl` no S3 ou stream no local. Arquivos apagados após commit
  ao trocar ou excluir.

### 5.4 Segurança (checklist)

- Fortify: rate limit de login (5/min por e-mail+IP), regenerate/invalidate de sessão,
  `Password::defaults()` (mín. 10, letras+números, `uncompromised()` em produção).
- `throttle` nas rotas: sugestões de busca 30/min, CEP 10/min, importação e download 20/min.
- Middleware `SecurityHeaders`: CSP com nonce (`Vite::useCspNonce`), `frame-ancestors 'none'`,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, HSTS em produção.
- Cookies `secure`/`httpOnly`/`SameSite=Lax`; `APP_DEBUG=false` no `.env.example` de produção.
- Paginação com teto (`per_page` ∈ {12, 24, 48}); `query` validada (`max:120`).
- Fontes e ícones **auto-hospedados** (sem CDN): CSP enxuta, sem vazamento para terceiros.
- Docker: segredos via `.env`, MySQL 8.4 LTS sem porta publicada, container não-root,
  healthchecks, build multi-stage (assets compilados na imagem).
- CI: `composer audit`, `npm audit --omit=dev`, Dependabot; `vendor/` sai do Git.

### 5.5 Interface (direção visual)

Mistura das referências: a **clareza de catálogo** do dLivros (fundo claro, grade de capas,
categorias na lateral) com a **energia** do BibliON (blocos de cor sólida, cards grandes,
contadores, carrosséis, FAQ) — com identidade própria.

- **Paleta** (tokens Tailwind): tinta `#1E1B4B` (texto, rodapé), roxo elétrico `#6D28D9`
  (primária), amarelo-sol `#FACC15` (CTA), coral `#FB7185`, menta `#2DD4BF`, papel `#FBF8F3`
  (fundo). Contraste AA verificado; modo escuro.
- **Tipografia**: Bricolage Grotesque (títulos, personalidade) + Instrument Sans (texto).
- **Telas**:
    - _Início_: hero roxo com busca e pilha de capas flutuando; faixa de categorias coloridas;
      carrossel "Destaques"; grade "Publicações recentes"; faixa de números com contagem
      animada (livros, autores, editoras); "Por que usar" em 3 cards; FAQ em acordeão.
    - _Catálogo_: lateral de categorias agrupada (fixa no desktop, gaveta no mobile), grade de
      capas responsiva, ordenação, filtros na URL, "carregar mais".
    - _Livro_: capa grande com inclinação 3D no hover, chips de metadados, sinopse "ler mais",
      baixar PDF, salvar na estante, compartilhar; carrosséis "Mais de <autor>" e "Mesma categoria".
    - _Autores_ e _Autor_: grade com fotos/iniciais; página com os livros.
    - _Busca_: paleta de comando (Ctrl/⌘+K) com resultados ao vivo (debounce + cancelamento),
      navegação por setas; página de resultados com abas "No acervo" / "No Google Books".
    - _Painel da editora_: números, tabelas dos meus livros/autores; formulários com ISBN que
      preenche tudo pelo Google Books, upload arrastar-e-soltar com prévia, CEP que preenche o
      endereço, validação ao vivo, toasts, diálogo de confirmação.
    - Login/cadastro, 404, 403, 500 e estados vazios com ilustrações SVG originais.
- **Toques divertidos**: botão "Me surpreenda" (embaralha e abre um livro aleatório); capas
  geradas (gradiente + título) quando o livro não tem capa; "Minha estante" no navegador
  (localStorage, sem conta) com lombadas coloridas; confete discreto ao publicar o primeiro
  livro. Tudo com fallback sem animação.
- Rascunho da Início:

```
┌──────────────────────────────────────────────────────────────┐
│ ▣ Gerenciador de Livros   Catálogo Autores   [⌘K Buscar…]  ☾ Entrar │
├──────────────────────────────────────────────────────────────┤
│ ██ ROXO ██████████████████████████████████  ▞▞ capas      │
│  Encontre seu próximo livro            [ buscar…   ]  ▞▞ flutuando │
│  [Explorar catálogo] [Me surpreenda 🎲]                      │
├──────────────────────────────────────────────────────────────┤
│ [Romance][Ficção][Técnicos][Poesia][Autoajuda] … (pílulas coloridas) │
│ DESTAQUES  ◀ ▯▯▯▯▯▯ ▶                                        │
│ PUBLICAÇÕES RECENTES  ▯▯▯▯ / ▯▯▯▯                            │
│ ██ +1.2k livros ██ +300 autores ██ +40 editoras ██ (contagem)  │
│ POR QUE USAR  [card amarelo][card coral][card menta]          │
│ PERGUNTAS FREQUENTES  ⊕ … ⊕ …                                │
└──────────────────────────────────────────────────────────────┘
```

### 5.6 Front-end (organização)

```
resources/js/
  pages/        (uma por rota Inertia: home, catalog, books/show, dashboard/books/form…)
  components/   ui/ (botão, input, diálogo, toast…), books/, authors/, layout/
  hooks/        useDebounce, useCep, useShelf, useCommandPalette…
  lib/          formatadores, máscara de ISBN/CEP, cliente de rotas (Wayfinder/Ziggy)
  types/        tipos dos Resources
```

Ícones: lucide-react. Animações: CSS + biblioteca `motion` só onde necessário.

### 5.7 Testes e qualidade

- **PHP (Pest)**: policies (visitante não cria; usuário não edita livro alheio), validação,
  uploads (`Storage::fake`), clientes HTTP (`Http::fake`, garante que a chave não vaza),
  cabeçalhos de segurança, throttle, busca combinada, download privado.
- **Front (Vitest + Testing Library)**: hooks (debounce, CEP, estante), paleta de comando com
  teclado, máscara de ISBN, componentes de formulário.
- **Estáticos**: Pint, Larastan (nível 6), ESLint, Prettier, `tsc --noEmit`.
- **CI (GitHub Actions)**: tudo acima + `composer audit` + `npm audit` + build.

### 5.8 Dados de demonstração e README

- Seeder com categorias, ~40 livros/~15 autores fictícios (capas geradas) e usuário demo
  local (`demo@gerenciador.test`), para o entrevistador ver tudo preenchido em 1 minuto.
- README novo em PT-BR: o que é, screenshots, como rodar (Docker ou `composer run dev`),
  arquitetura, decisões de segurança, testes, histórico (v1 teste técnico → v2 renovação).

### 5.9 Regras de produto (decididas por Claude na revisão do documento)

- Cadastro aberto: qualquer pessoa vira "editora"; precisa verificar o e-mail para publicar.
  Local usa `MAIL_MAILER=log`; o usuário demo já vem verificado.
- Catálogo, páginas de livro/autor e detalhes de volumes do Google Books são públicos.
  Importar um volume do Google exige login; a categoria vem de `categories` do Google
  (mapeada para a local mais próxima, senão "Outros") e o autor é encontrado ou criado na
  conta de quem importa.
- Download do PDF continua público (como hoje), mas passa pela rota com throttle e URL temporária.
- Paleta de comando busca só no acervo local (rápido, sem gastar cota) e oferece a linha
  "Buscar no Google Books" que abre a página de resultados.
- Números da Início vêm do banco (os do rascunho são ilustrativos).
- Nome do produto continua "Gerenciador de Livros".

## 6. Restrições

- PHP ≥ 8.3, Node 22, MySQL 8.4 (SQLite para testes e para rodar rápido).
- Ambiente desta sessão: npm liberado; **Packagist bloqueado** — sem ele não dá para
  instalar dependências PHP nem rodar os testes PHP aqui.

## 7. Deixado para quem implementa

Divisão exata dos componentes, textos de interface, nomes de rotas, detalhes de animação,
quantidade exata de itens de demo, nível do Larastan se o kit exigir ajuste.
