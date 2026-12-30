/**
 * Uma matéria do site (Matemática, Física, Química): cada uma tem a sua página,
 * os seus grupos de conteúdos (níveis) e os seus filtros no menu.
 *
 * A página diz qual é a matéria dela em <body data-area="fisica">; sem isso, é Matemática.
 * Para criar uma matéria nova: acrescente-a em Area.TODAS e crie os conteúdos com area: '<id>'.
 */
class Area {
    constructor({ id, nome, pagina, niveis, filtros, inicial, etapa, apresentacao, titulo, descricao }) {
        this.id = id;
        this.nome = nome;
        this.pagina = pagina;               // página da matéria (matematica.html, fisica.html...)
        this.niveis = niveis;               // { número: 'nome do grupo' }
        this.filtros = filtros;             // botões do menu: [[nível, texto]]; vazio = sem filtros
        this.inicial = inicial;             // conteúdo aberto na primeira visita
        this.etapa = etapa;                 // etapa escolar (para o Google), quando não depende do nível
        this.apresentacao = apresentacao;   // texto do cabeçalho
        this.titulo = titulo;               // título da página da matéria
        this.descricao = descricao;         // descrição da página da matéria (Google)
    }

    /** Nome do grupo de um nível. Ex.: Física, nível 1 → "Física 1 · Mecânica". */
    nomeDoNivel(nivel) {
        return this.niveis[nivel] || '';
    }

    static TODAS = [
        new Area({
            id: 'matematica',
            nome: 'Matemática',
            pagina: 'matematica.html',
            niveis: { 1: 'Fundamental I', 2: 'Fundamental II', 3: 'Ensino Médio' },
            filtros: [[0, 'Todos'], [1, 'Fund. I'], [2, 'Fund. II'], [3, 'Médio']],
            inicial: 'bhaskara',
            etapa: null,
            apresentacao: 'Seu laboratório de matemática, do 1º ano do fundamental ao 3º ano do ensino médio. '
                + 'Escolha o conteúdo, digite os números e veja a resposta com a conta montada, '
                + 'as fórmulas e os gráficos, do jeitinho que se faz no caderno. '
                + 'Para estudar, conferir a lição e tirar dúvidas.',
            titulo: 'QuantixLab: calculadoras de matemática grátis com passo a passo',
            descricao: 'Calculadoras de matemática grátis com a conta montada passo a passo, fórmulas e gráficos.',
        }),
        new Area({
            id: 'fisica',
            nome: 'Física',
            pagina: 'fisica.html',
            niveis: { 1: '1º ano', 2: '2º ano', 3: '3º ano' },
            filtros: [[0, 'Todos'], [1, '1º ano'], [2, '2º ano'], [3, '3º ano']],
            inicial: 'mru',
            etapa: 'Ensino Médio',
            apresentacao: 'Seu laboratório de física do ensino médio. '
                + 'Escolha o assunto, diga o que quer descobrir e digite os dados: aparecem a fórmula, '
                + 'a fórmula isolada, a conta montada e a resposta com a unidade.',
            titulo: 'QuantixLab Física: calculadoras de física grátis com passo a passo',
            descricao: 'Calculadoras de física do ensino médio com passo a passo: vetores, MRU, MRUV, lançamento oblíquo, leis de Newton, energia, rotação, gravitação, fluidos, oscilações, som, calorimetria, gases, lei de Ohm, capacitores, circuitos, magnetismo, indução, ondas, lentes, interferência, difração, relatividade, quântica e física nuclear.',
        }),
        new Area({
            id: 'quimica',
            nome: 'Química',
            pagina: 'quimica.html',
            niveis: { 1: '1º ano', 2: '2º ano', 3: '3º ano' },
            filtros: [[0, 'Todos'], [1, '1º ano'], [2, '2º ano'], [3, '3º ano']],
            inicial: 'materia',
            etapa: 'Ensino Médio',
            apresentacao: 'Seu laboratório de química do ensino médio: estrutura atômica, tabela periódica, estequiometria, soluções, '
                + 'termoquímica, cinética, equilíbrio, pH, eletroquímica e orgânica, com a conta montada passo a passo.',
            titulo: 'QuantixLab Química: calculadoras de química grátis com passo a passo',
            descricao: 'Calculadoras de química do ensino médio com passo a passo: distribuição eletrônica, geometria molecular, nomenclatura, Nox, massa molar, balanceamento, estequiometria, gases, soluções, coligativas, termoquímica, cinética, equilíbrio, pH, hidrólise, pilhas e eletrólise, radioatividade e orgânica.',
        }),
    ];

    static PADRAO = 'matematica';

    static buscar(id) {
        return Area.TODAS.find((area) => area.id === id) || Area.TODAS.find((area) => area.id === Area.PADRAO);
    }
}
