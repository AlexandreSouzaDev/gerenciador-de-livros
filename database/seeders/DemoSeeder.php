<?php

namespace Database\Seeders;

use App\Models\Author;
use App\Models\Category;
use App\Models\User;
use App\Support\Isbn;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Acervo de demonstração: três editoras, 15 autores e 40 livros fictícios
 * (sem capa — a interface gera capas a partir do título). Só roda fora de
 * produção. Não usa Faker para funcionar também sem dependências de dev.
 */
class DemoSeeder extends Seeder
{
    public const EMAIL = 'demo@gerenciador.test';

    public const PASSWORD = 'gerenciador2026';

    /** @var array<string, array{name: string, email: string, authors: list<array{0: string, 1: string, 2: string}>}> */
    private const PUBLISHERS = [
        'vento-sul' => [
            'name' => 'Editora Vento Sul',
            'email' => self::EMAIL,
            'authors' => [
                ['Iara Montenegro', 'Vitória', 'ES'],
                ['Benedito Sales', 'Serra', 'ES'],
                ['Lúcia Araújo Prates', 'Salvador', 'BA'],
                ['Tomé Bezerra', 'Recife', 'PE'],
                ['Marina Castellani', 'Curitiba', 'PR'],
                ['Otávio Rangel', 'Belo Horizonte', 'MG'],
                ['Helena Dantas Vieira', 'Natal', 'RN'],
            ],
        ],
        'casa-lume' => [
            'name' => 'Casa Lume',
            'email' => 'lume@gerenciador.test',
            'authors' => [
                ['Caetano Brum', 'Porto Alegre', 'RS'],
                ['Rosa Itaperuna', 'Niterói', 'RJ'],
                ['Joaquim Feital', 'São Paulo', 'SP'],
                ['Débora Nascente', 'Manaus', 'AM'],
                ['Raul Quintanilha', 'Goiânia', 'GO'],
            ],
        ],
        'selo-mare' => [
            'name' => 'Selo Maré',
            'email' => 'mare@gerenciador.test',
            'authors' => [
                ['Celina Moura Leal', 'Fortaleza', 'CE'],
                ['Anselmo Viana', 'Belém', 'PA'],
                ['Yara Bittencourt', 'Florianópolis', 'SC'],
            ],
        ],
    ];

    /** @var list<array{0: string, 1: string, 2: string, 3: int, 4: int}> título, categoria, editora, ano, páginas */
    private const BOOKS = [
        ['O Inverno das Baleias', 'ficcao-e-aventura', 'vento-sul', 2021, 312],
        ['Cartas para Ninguém', 'romance', 'vento-sul', 2019, 228],
        ['A Cidade Debaixo do Rio', 'ficcao-fantastica', 'vento-sul', 2023, 404],
        ['Quintal de Sal', 'poesia', 'vento-sul', 2018, 96],
        ['O Relojoeiro de Itaúnas', 'policial-e-misterio', 'vento-sul', 2022, 276],
        ['Mapas de Areia', 'turismo-e-viagem', 'vento-sul', 2020, 188],
        ['Pequeno Tratado das Coisas Perdidas', 'contos-cronicas-e-ensaios', 'vento-sul', 2017, 164],
        ['Os Meninos da Ladeira', 'infantojuvenil', 'vento-sul', 2024, 120],
        ['Programando Sem Medo', 'computacao-e-tecnologia', 'vento-sul', 2025, 348],
        ['A Última Estação de Trem', 'romance', 'vento-sul', 2016, 254],
        ['Moqueca, Pirão e Memória', 'gastronomia', 'vento-sul', 2021, 210],
        ['Sete Luas sobre Vitória', 'ficcao-cientifica', 'vento-sul', 2024, 366],
        ['Diário de uma Ilha', 'biografias-e-memorias', 'vento-sul', 2015, 198],
        ['O Som das Panelas de Barro', 'historia', 'vento-sul', 2019, 290],
        ['Rir é Coisa Séria', 'humor', 'vento-sul', 2022, 142],
        ['Noite no Farol', 'suspense-e-terror', 'vento-sul', 2023, 238],
        ['Hortas na Varanda', 'ciencias', 'casa-lume', 2020, 176],
        ['Contabilidade para Quem Odeia Números', 'administracao-e-negocios', 'casa-lume', 2024, 220],
        ['A Mulher que Colecionava Ventos', 'romance', 'casa-lume', 2018, 302],
        ['Gramática da Saudade', 'linguistica-e-idiomas', 'casa-lume', 2017, 260],
        ['O Detetive de Pijama', 'policial-e-misterio', 'casa-lume', 2021, 214],
        ['Cartografia do Cansaço', 'psicologia', 'casa-lume', 2023, 232],
        ['Pés na Estrada, Cabeça nas Nuvens', 'turismo-e-viagem', 'casa-lume', 2019, 204],
        ['A Biblioteca Invisível', 'ficcao-fantastica', 'casa-lume', 2022, 388],
        ['Respirar Devagar', 'autoajuda', 'casa-lume', 2020, 150],
        ['Direito para Todo Dia', 'direito', 'casa-lume', 2025, 330],
        ['Sobre Cidades e Formigas', 'politica-filosofia-e-ciencias-sociais', 'casa-lume', 2016, 272],
        ['Bola de Meia', 'esportes-e-jogos', 'casa-lume', 2018, 168],
        ['Canções do Porto', 'artes-cinema-e-musica', 'casa-lume', 2021, 224],
        ['O Céu Pertence às Pipas', 'infantojuvenil', 'casa-lume', 2024, 88],
        ['Marés de Setembro', 'romance', 'selo-mare', 2020, 246],
        ['Ninguém Volta do Mangue', 'suspense-e-terror', 'selo-mare', 2023, 258],
        ['A Fé das Pequenas Coisas', 'religiao-e-espiritualidade', 'selo-mare', 2019, 184],
        ['Atlas dos Rios Esquecidos', 'historia', 'selo-mare', 2022, 340],
        ['Física na Cozinha', 'ciencias', 'selo-mare', 2021, 196],
        ['Cem Dias para a Prova', 'concursos', 'selo-mare', 2025, 420],
        ['Lições de Geometria para Crianças', 'didaticos', 'selo-mare', 2018, 112],
        ['O Remédio e a Dose', 'saude-e-medicina', 'selo-mare', 2024, 286],
        ['Crônicas do Ônibus 507', 'contos-cronicas-e-ensaios', 'selo-mare', 2017, 156],
        ['Vinte Poemas e um Mergulho', 'poesia', 'selo-mare', 2023, 84],
    ];

    public function run(): void
    {
        $categories = Category::query()->pluck('id', 'slug');
        $authorsByPublisher = [];
        $users = [];

        foreach (self::PUBLISHERS as $key => $publisher) {
            $user = User::query()->firstOrCreate(
                ['email' => $publisher['email']],
                [
                    'name' => $publisher['name'],
                    'password' => Hash::make($publisher['email'] === self::EMAIL ? self::PASSWORD : Str::password(32)),
                ],
            );
            $user->forceFill(['email_verified_at' => $user->email_verified_at ?? now()])->save();
            $users[$key] = $user;

            $authorsByPublisher[$key] = collect($publisher['authors'])->map(
                fn (array $author): Author => $user->authors()->firstOrCreate(
                    ['name' => $author[0]],
                    [
                        'city' => $author[1],
                        'state' => $author[2],
                        'country' => 'Brasil',
                        'bio' => "{$author[0]} vive em {$author[1]} ({$author[2]}) e escreve para a {$publisher['name']}.",
                    ],
                ),
            )->all();
        }

        foreach (self::BOOKS as $index => [$title, $category, $publisherKey, $year, $pages]) {
            $authors = $authorsByPublisher[$publisherKey];
            $author = $authors[$index % count($authors)];
            $isbn = self::isbnFor($index + 1);

            $users[$publisherKey]->books()->firstOrCreate(
                ['isbn' => $isbn],
                [
                    'author_id' => $author->id,
                    'category_id' => $categories[$category] ?? Category::fallback()->id,
                    'title' => $title,
                    'publisher' => self::PUBLISHERS[$publisherKey]['name'],
                    'publication_year' => $year,
                    'pages' => $pages,
                    'synopsis' => self::synopsis($title, $author->name),
                ],
            );
        }
    }

    /**
     * ISBN-13 válido e estável: prefixo 978-65 + número sequencial + dígito verificador.
     */
    private static function isbnFor(int $number): string
    {
        $body = '97865999'.str_pad((string) $number, 4, '0', STR_PAD_LEFT);

        foreach (range(0, 9) as $check) {
            if (Isbn::normalize($body.$check) !== null) {
                return $body.$check;
            }
        }

        throw new \LogicException('Sempre existe um dígito verificador válido.');
    }

    private static function synopsis(string $title, string $author): string
    {
        return "Em “{$title}”, {$author} conduz o leitor por personagens comuns diante de escolhas difíceis. "
            ."Um livro fictício criado para demonstrar o acervo do Gerenciador de Livros.";
    }
}
