# Apresentação do projeto

Material para apresentar o Gerenciador de Livros em entrevistas: vídeo, pitch, roteiro de demonstração ao vivo, pontos técnicos com os arquivos que os provam e perguntas prováveis com respostas.

[← Voltar ao README](../README.md)

## Vídeo

[![Vídeo de apresentação](video/preview.webp)](https://alexandresouzadev.github.io/gerenciador-de-livros/apresentacao.mp4)

**[Assistir ao vídeo completo (2 min 11 s)](https://alexandresouzadev.github.io/gerenciador-de-livros/apresentacao.mp4)**. O arquivo está em [`docs/video/apresentacao.mp4`](video/apresentacao.mp4) (1280×720, sem áudio, com legendas na tela) e pode ser enviado direto no LinkedIn ou anexado a uma candidatura.

| Tempo | Cena                       | O que mostra                                                                |
| ----- | -------------------------- | --------------------------------------------------------------------------- |
| 0:00  | Abertura                   | Nome do projeto, stack e autor                                              |
| 0:04  | De teste técnico a produto | Tela da versão 2024 ao lado da versão 2026                                  |
| 0:10  | Página inicial             | Vitrine, gêneros, carrosséis                                                |
| 0:27  | Busca com Ctrl + K         | Resultados ao vivo e navegação pelo teclado                                 |
| 0:35  | Página do livro            | Ficha técnica, "Guardar na estante" e a gaveta Minha estante                |
| 0:44  | Catálogo                   | Filtro por categoria e "carregar mais"                                      |
| 0:58  | Tema escuro                | Troca de tema                                                               |
| 1:06  | Painel da editora          | Números da editora e últimos livros                                         |
| 1:14  | Publicar pelo ISBN         | ISBN digitado, formulário preenchido pelo Google Books, prévia e publicação |
| 1:32  | Autor com CEP              | Endereço preenchido pela BrasilAPI                                          |
| 1:43  | Arquitetura                | Controller → Form Request → Action → Policy → Resource → React              |
| 1:50  | Segurança                  | As oito principais correções                                                |
| 1:58  | Testes e entrega           | PHPUnit, Vitest, Larastan, Docker, GitHub Pages                             |
| 2:06  | Encerramento               | Links da demo, do código e do LinkedIn                                      |

## Pitch de 30 segundos

> O Gerenciador de Livros é um catálogo para editoras independentes. Leitores buscam e baixam livros; editoras publicam digitando só o ISBN, e o sistema busca o resto no Google Books. Comecei como teste técnico em 2024 e reconstruí em 2026 com Laravel 13, React e TypeScript, corrigindo os problemas de segurança da primeira versão e organizando o código em camadas testadas. Tem demo online e roda com um comando.

## Pitch de 2 minutos

1. **O problema.** Editoras pequenas precisam de um lugar simples para mostrar e distribuir os livros. Cadastrar cada livro à mão é chato e cheio de erro.
2. **A solução.** A editora digita o ISBN; título, editora, ano, sinopse, categoria e capa chegam do Google Books. Leitores encontram tudo pela busca com <kbd>Ctrl</kbd>+<kbd>K</kbd>, salvam na estante e baixam o PDF.
3. **O que mudou da v1 para a v2.** Na versão de 2024 qualquer visitante apagava livros, o TLS estava desligado e a chave da API podia aparecer em mensagem de erro. Na v2 tem login com 2FA, permissões por dono, limites de requisição, CSP e PDFs em disco privado.
4. **Como o código está organizado.** Controllers finos, Form Requests para validar, Actions para cada caso de uso, Policies para permissão e API Resources como contrato com o React. As rotas viram funções TypeScript com o Wayfinder.
5. **Qualidade.** 157 testes PHP (Feature e Unit) e 45 testes React, Larastan nível 7, CI no GitHub Actions, Docker e demo publicada automaticamente.

## Roteiro de demonstração ao vivo (5 minutos)

Use a [demo online](https://alexandresouzadev.github.io/gerenciador-de-livros/) se não houver ambiente local. Com ambiente local, rode `composer setup && composer run dev` antes da entrevista e entre com `demo@gerenciador.test` / `gerenciador2026`.

| Passo | Faça                                                    | Fale                                                                                                       |
| ----- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| 1     | Abra a página inicial e role até os carrosséis          | "A vitrine vem de um único controller que monta destaques, contadores e categorias."                       |
| 2     | Aperte <kbd>Ctrl</kbd>+<kbd>K</kbd> e digite "crônicas" | "Sugestões com debounce de 250 ms, limitadas a 30 por minuto por IP, buscando título, autor e ISBN."       |
| 3     | Abra o livro e clique em "Guardar na estante"           | "A estante fica no `localStorage`, por um hook testado. Leitor não precisa de conta."                      |
| 4     | Volte e busque um título famoso pela página de busca    | "Os resultados do Google Books chegam depois do acervo, com deferred props do Inertia."                    |
| 5     | Entre como editora e abra "Publicar livro"              | "Só usuário logado e com e-mail confirmado chega aqui. A Policy garante que cada um edita só o que é seu." |
| 6     | Digite um ISBN e clique em "Buscar no Google Books"     | "O ISBN é normalizado para ISBN-13, validado pelo dígito verificador, e a categoria é deduzida do Google." |
| 7     | Arraste uma capa e publique                             | "A Action grava os arquivos e o livro numa transação; se o insert falhar, os arquivos são apagados."       |
| 8     | Abra "Cadastrar autor" e digite um CEP                  | "BrasilAPI com timeout, retry e cache. Se cair, a tela avisa e o formulário continua funcionando."         |
| 9     | Mostre o código (próxima seção)                         | Escolha dois ou três pontos técnicos conforme o interesse da vaga.                                         |

## Pontos técnicos para mostrar no código

| Tema                          | Arquivo                                                                                                          | O que destacar                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Controller fino               | [`BookController.php`](../app/Http/Controllers/BookController.php)                                               | Recebe, delega para a Action, devolve página                     |
| Validação + normalização      | [`StoreBookRequest.php`](../app/Http/Requests/Books/StoreBookRequest.php), [`Isbn.php`](../app/Support/Isbn.php) | ISBN em qualquer formato vira ISBN-13; autor precisa ser do dono |
| Caso de uso                   | [`CreateBook.php`](../app/Actions/Books/CreateBook.php)                                                          | Transação e limpeza de arquivos órfãos                           |
| Permissão                     | [`BookPolicy.php`](../app/Policies/BookPolicy.php)                                                               | Dono por `user_id`, que não é preenchível pelo formulário        |
| Integração resiliente         | [`CallsExternalApi.php`](../app/Services/Concerns/CallsExternalApi.php)                                          | Timeout, retry, cache e logs sem segredo                         |
| Cabeçalhos de segurança       | [`SecurityHeaders.php`](../app/Http/Middleware/SecurityHeaders.php)                                              | CSP com nonce compartilhado com o Vite                           |
| Busca segura                  | [`Like.php`](../app/Support/Like.php)                                                                            | `%` e `_` digitados viram texto, não curinga                     |
| Contrato com o front          | [`BookResource.php`](../app/Http/Resources/BookResource.php), [`models.ts`](../resources/js/types/models.ts)     | Mesmos campos dos dois lados                                     |
| Componente interativo testado | [`command-palette.tsx`](../resources/js/components/search/command-palette.tsx)                                   | Teclado, debounce, cancelamento de requisições antigas           |
| Teste de integração externa   | [`GoogleBooksClientTest.php`](../tests/Feature/External/GoogleBooksClientTest.php)                               | `Http::fake` para sucesso, erro e timeout                        |

## Perguntas prováveis

**Por que Inertia e não uma API REST com React separado?**
Para um produto com um único front, o Inertia mantém rotas, sessões, validação e autorização no Laravel. Não preciso de CORS, de token no navegador nem de duplicar regras. Se um app mobile surgir, as Actions já isolam a regra de negócio e uma API pode chamar as mesmas classes.

**Por que Actions e não Services?**
Um Service costuma virar um arquivo com tudo do recurso. Uma Action faz uma coisa (`CreateBook`, `ImportGoogleBook`), é fácil de testar sozinha e de reaproveitar: a importação do Google Books chama `CreateBook` em vez de repetir a lógica.

**Como você garante que uma editora não edita o livro de outra?**
Em três lugares: a Policy compara o `user_id`; o `user_id` não está no `$fillable`, então não vem do formulário; e o Form Request confere se o autor escolhido também pertence à editora. Há testes para cada caso em `tests/Feature/Security/PolicyTest.php`.

**O que acontece se o Google Books cair?**
O cliente HTTP tenta de novo duas vezes com 200 ms de intervalo e desiste em 5 segundos. A falha vira a exceção `ExternalServiceUnavailable`, e a tela mostra uma mensagem; o acervo local continua funcionando. O log registra o erro sem a URL, para não expor a chave.

**Como você evita N+1 no catálogo?**
As consultas do catálogo carregam `author` e `category` com `with()`, e `Model::shouldBeStrict()` fora de produção faz o Laravel lançar erro se algum relacionamento for carregado de forma preguiçosa.

**Como o upload é validado?**
Pelo tipo real do arquivo (não pela extensão), tamanho máximo (2 MB na capa, 20 MB no PDF) e dimensões mínimas da capa. O nome é gerado aleatoriamente e o PDF vai para um disco privado, servido só pela rota de download com limite de requisições.

**O que você faria com mais tempo?**
Busca em texto completo com Scout + Meilisearch, leitor de PDF no navegador, estatísticas de download no painel e testes de ponta a ponta com Playwright.

**Qual foi a parte mais difícil?**
Manter as rotas da v1 funcionando (por exemplo `/books/{id}`, que aceita id numérico do acervo e id do Google Books) enquanto reorganizava todo o resto. Resolvi com uma restrição de padrão na rota e testes cobrindo os dois casos.

## Números

| Item                        | Quantidade                        |
| --------------------------- | --------------------------------- |
| Testes PHP (Feature + Unit) | 157                               |
| Testes React (Vitest)       | 45                                |
| Classes PHP em `app/`       | 59                                |
| Arquivos TypeScript/TSX     | 137 (sem contar testes)           |
| Categorias                  | 29, em 3 grupos                   |
| Acervo de demonstração      | 40 livros, 15 autores, 3 editoras |

## Links

- Demo: https://alexandresouzadev.github.io/gerenciador-de-livros/
- Vídeo: https://alexandresouzadev.github.io/gerenciador-de-livros/apresentacao.mp4
- Código: https://github.com/AlexandreSouzaDev/gerenciador-de-livros
- LinkedIn: https://www.linkedin.com/in/alexandresouzadev07
