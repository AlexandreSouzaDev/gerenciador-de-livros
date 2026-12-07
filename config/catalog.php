<?php

/*
|--------------------------------------------------------------------------
| Catálogo
|--------------------------------------------------------------------------
|
| Categorias fixas do acervo, agrupadas como numa livraria, e o mapa que
| traduz as categorias em inglês do Google Books para as nossas. O mapa é
| lido em ordem: termos mais específicos vêm antes dos genéricos.
|
*/

return [

    'groups' => [
        'literatura' => 'Literatura e Ficção',
        'tecnicos' => 'Técnicos e Acadêmicos',
        'outros' => 'Outros',
    ],

    'categories' => [
        ['name' => 'Romance', 'slug' => 'romance', 'group' => 'literatura', 'color' => 'coral'],
        ['name' => 'Biografias e Memórias', 'slug' => 'biografias-e-memorias', 'group' => 'literatura', 'color' => 'sun'],
        ['name' => 'Ficção e Aventura', 'slug' => 'ficcao-e-aventura', 'group' => 'literatura', 'color' => 'mint'],
        ['name' => 'Ficção Fantástica', 'slug' => 'ficcao-fantastica', 'group' => 'literatura', 'color' => 'grape'],
        ['name' => 'Ficção Científica', 'slug' => 'ficcao-cientifica', 'group' => 'literatura', 'color' => 'mint'],
        ['name' => 'Contos, Crônicas e Ensaios', 'slug' => 'contos-cronicas-e-ensaios', 'group' => 'literatura', 'color' => 'sun'],
        ['name' => 'Infantojuvenil', 'slug' => 'infantojuvenil', 'group' => 'literatura', 'color' => 'sun'],
        ['name' => 'Policial e Mistério', 'slug' => 'policial-e-misterio', 'group' => 'literatura', 'color' => 'grape'],
        ['name' => 'Humor', 'slug' => 'humor', 'group' => 'literatura', 'color' => 'coral'],
        ['name' => 'Poesia', 'slug' => 'poesia', 'group' => 'literatura', 'color' => 'coral'],
        ['name' => 'Suspense e Terror', 'slug' => 'suspense-e-terror', 'group' => 'literatura', 'color' => 'grape'],

        ['name' => 'Artes, Cinema e Música', 'slug' => 'artes-cinema-e-musica', 'group' => 'tecnicos', 'color' => 'coral'],
        ['name' => 'Administração e Negócios', 'slug' => 'administracao-e-negocios', 'group' => 'tecnicos', 'color' => 'mint'],
        ['name' => 'Direito', 'slug' => 'direito', 'group' => 'tecnicos', 'color' => 'grape'],
        ['name' => 'Política, Filosofia e Ciências Sociais', 'slug' => 'politica-filosofia-e-ciencias-sociais', 'group' => 'tecnicos', 'color' => 'sun'],
        ['name' => 'Didáticos', 'slug' => 'didaticos', 'group' => 'tecnicos', 'color' => 'mint'],
        ['name' => 'Concursos', 'slug' => 'concursos', 'group' => 'tecnicos', 'color' => 'grape'],
        ['name' => 'Computação e Tecnologia', 'slug' => 'computacao-e-tecnologia', 'group' => 'tecnicos', 'color' => 'mint'],
        ['name' => 'História', 'slug' => 'historia', 'group' => 'tecnicos', 'color' => 'sun'],
        ['name' => 'Gastronomia', 'slug' => 'gastronomia', 'group' => 'tecnicos', 'color' => 'coral'],
        ['name' => 'Linguística e Idiomas', 'slug' => 'linguistica-e-idiomas', 'group' => 'tecnicos', 'color' => 'grape'],
        ['name' => 'Psicologia', 'slug' => 'psicologia', 'group' => 'tecnicos', 'color' => 'coral'],
        ['name' => 'Ciências', 'slug' => 'ciencias', 'group' => 'tecnicos', 'color' => 'mint'],
        ['name' => 'Saúde e Medicina', 'slug' => 'saude-e-medicina', 'group' => 'tecnicos', 'color' => 'sun'],

        ['name' => 'Autoajuda', 'slug' => 'autoajuda', 'group' => 'outros', 'color' => 'sun'],
        ['name' => 'Esportes e Jogos', 'slug' => 'esportes-e-jogos', 'group' => 'outros', 'color' => 'mint'],
        ['name' => 'Religião e Espiritualidade', 'slug' => 'religiao-e-espiritualidade', 'group' => 'outros', 'color' => 'grape'],
        ['name' => 'Turismo e Viagem', 'slug' => 'turismo-e-viagem', 'group' => 'outros', 'color' => 'coral'],
        ['name' => 'Outros', 'slug' => 'outros', 'group' => 'outros', 'color' => 'grape'],
    ],

    'fallback_category' => 'outros',

    // [termo em minúsculas procurado nas categorias do Google, slug local]
    'google_map' => [
        ['juvenile', 'infantojuvenil'],
        ['science fiction', 'ficcao-cientifica'],
        ['fantasy', 'ficcao-fantastica'],
        ['mystery', 'policial-e-misterio'],
        ['detective', 'policial-e-misterio'],
        ['crime', 'policial-e-misterio'],
        ['horror', 'suspense-e-terror'],
        ['thriller', 'suspense-e-terror'],
        ['suspense', 'suspense-e-terror'],
        ['romance', 'romance'],
        ['love stories', 'romance'],
        ['biography', 'biografias-e-memorias'],
        ['autobiography', 'biografias-e-memorias'],
        ['poetry', 'poesia'],
        ['humor', 'humor'],
        ['comics', 'humor'],
        ['literary collections', 'contos-cronicas-e-ensaios'],
        ['literary criticism', 'contos-cronicas-e-ensaios'],
        ['computers', 'computacao-e-tecnologia'],
        ['technology', 'computacao-e-tecnologia'],
        ['business', 'administracao-e-negocios'],
        ['economics', 'administracao-e-negocios'],
        ['law', 'direito'],
        ['philosophy', 'politica-filosofia-e-ciencias-sociais'],
        ['political', 'politica-filosofia-e-ciencias-sociais'],
        ['social science', 'politica-filosofia-e-ciencias-sociais'],
        ['study aids', 'concursos'],
        ['education', 'didaticos'],
        ['foreign language', 'linguistica-e-idiomas'],
        ['language arts', 'linguistica-e-idiomas'],
        ['psychology', 'psicologia'],
        ['medical', 'saude-e-medicina'],
        ['health', 'saude-e-medicina'],
        ['cooking', 'gastronomia'],
        ['history', 'historia'],
        ['science', 'ciencias'],
        ['mathematics', 'ciencias'],
        ['nature', 'ciencias'],
        ['music', 'artes-cinema-e-musica'],
        ['performing arts', 'artes-cinema-e-musica'],
        ['photography', 'artes-cinema-e-musica'],
        ['art', 'artes-cinema-e-musica'],
        ['self-help', 'autoajuda'],
        ['sports', 'esportes-e-jogos'],
        ['games', 'esportes-e-jogos'],
        ['religion', 'religiao-e-espiritualidade'],
        ['travel', 'turismo-e-viagem'],
        ['fiction', 'ficcao-e-aventura'],
    ],

    'per_page_options' => [12, 24, 48],

    'per_page_default' => 24,

];
