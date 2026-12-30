/**
 * Física 4 · Óptica e Ondas: interferência da luz.
 *   d · sen θ = m · λ (claro)      d · sen θ = (m + ½) · λ (escuro)      y = m · λ · L ÷ d      2 · n · t = (m + ½) · λ      2 · Δd = N · λ
 */
class Interferencia extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { graus } = CalculadoraDeFormulas;
        const arcsen = (s) => {
            if (Math.abs(s) > 1) throw new ErroEntrada('Essa franja não existe: o seno passaria de 1. Use uma ordem m menor.');
            return graus(Math.asin(s));
        };
        const lambda = () => p('l', 'λ', 'Comprimento de onda', 'm', '600 × 10^-9');
        const ordem = (padrao = '1') => v('m', 'm', 'Ordem da franja (0, 1, 2...)', '', padrao);
        super({
            id: 'interferencia-luz',
            area: 'fisica',
            nivel: 2,
            nome: 'Interferência da luz (Young e películas)',
            descricao: 'Experimento de Young com fenda dupla: franjas claras e escuras, posição das franjas na tela, películas finas (bolha de sabão) e interferômetro de Michelson.',
            dica: 'Use metros: 600 nm = 600 × 10^-9 m; 0,1 mm = 1 × 10^-4 m. m é a ordem da franja (0 é a central).',
            tipos: [
                {
                    id: 'claras',
                    nome: 'Franjas claras: d · sen θ = m · λ',
                    formula: 'd · sen θ = m · λ',
                    variaveis: [v('th', 'θ', 'Ângulo da franja', '°', ''), p('d', 'd', 'Distância entre as fendas', 'm', '1 × 10^-5'), ordem(), lambda()],
                    isolar: {
                        th: ['arcsen({m} · {l} ÷ {d})', (x) => arcsen((x.m * x.l) / x.d)],
                        l: ['{d} · sen {th}° ÷ {m}', (x) => (x.d * Math.sin((x.th * Math.PI) / 180)) / x.m],
                        d: ['{m} · {l} ÷ sen {th}°', (x) => (x.m * x.l) / Math.sin((x.th * Math.PI) / 180)],
                    },
                    notas: ['Diferença de caminho ΔL = d · sen θ', 'Interferência construtiva: ΔL = 0, λ, 2λ...'],
                },
                {
                    id: 'escuras',
                    nome: 'Franjas escuras: d · sen θ = (m + ½) · λ',
                    formula: 'd · sen θ = (m + ½) · λ',
                    variaveis: [v('th', 'θ', 'Ângulo da franja escura', '°', ''), p('d', 'd', 'Distância entre as fendas', 'm', '1 × 10^-5'), ordem('0'), lambda()],
                    isolar: {
                        th: ['arcsen(({m} + 0,5) · {l} ÷ {d})', (x) => arcsen(((x.m + 0.5) * x.l) / x.d)],
                    },
                    notas: ['Interferência destrutiva: ΔL = λ/2, 3λ/2...'],
                },
                {
                    id: 'tela',
                    nome: 'Posição na tela (Young): y = m · λ · L ÷ d',
                    formula: 'y = m · λ · L ÷ d',
                    variaveis: [v('y', 'y', 'Distância da franja ao centro da tela', 'm', ''), ordem(), lambda(), p('L', 'L', 'Distância das fendas até a tela', 'm', '2'), p('d', 'd', 'Distância entre as fendas', 'm', '1 × 10^-4')],
                    isolar: {
                        y: ['{m} · {l} · {L} ÷ {d}', (x) => (x.m * x.l * x.L) / x.d],
                        l: ['{y} · {d} ÷ ({m} · {L})', (x) => (x.y * x.d) / (x.m * x.L)],
                        d: ['{m} · {l} · {L} ÷ {y}', (x) => (x.m * x.l * x.L) / x.y],
                    },
                    notas: ['Vale para ângulos pequenos (tela longe)', 'Distância entre franjas vizinhas: Δy = λ · L ÷ d'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Distância entre franjas vizinhas: Δy = λ · L ÷ d = ${f(((x.l * x.L) / x.d) * 1000)} mm`);
                    },
                },
                {
                    id: 'pelicula',
                    nome: 'Película fina (clara por reflexão): 2 · n · t = (m + ½) · λ',
                    formula: '2 · n · t = (m + ½) · λ',
                    variaveis: [p('t', 't', 'Espessura da película', 'm', ''), p('n', 'n', 'Índice de refração da película', '', '1,33'), ordem('0'), lambda()],
                    isolar: {
                        t: ['({m} + 0,5) · {l} ÷ (2 · {n})', (x) => ((x.m + 0.5) * x.l) / (2 * x.n)],
                        l: ['2 · {n} · {t} ÷ ({m} + 0,5)', (x) => (2 * x.n * x.t) / (x.m + 0.5)],
                    },
                    notas: ['Vale para película no ar (bolha de sabão, óleo na água com n maior que o de baixo)', 'Escura por reflexão: 2 · n · t = m · λ', 'É o que dá as cores da bolha de sabão'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em nanômetros: t = ${f(x.t * 1e9)} nm`);
                    },
                },
                {
                    id: 'michelson',
                    nome: 'Interferômetro de Michelson: 2 · Δd = N · λ',
                    formula: '2 · Δd = N · λ',
                    variaveis: [p('dd', 'Δd', 'Quanto o espelho andou', 'm', ''), p('N', 'N', 'Franjas que passaram', '', '100'), lambda()],
                    isolar: {
                        dd: ['{N} · {l} ÷ 2', (x) => (x.N * x.l) / 2],
                        l: ['2 · {dd} ÷ {N}', (x) => (2 * x.dd) / x.N],
                        N: ['2 · {dd} ÷ {l}', (x) => (2 * x.dd) / x.l],
                    },
                    notas: ['Mede distâncias menores que um fio de cabelo; foi usado para detectar ondas gravitacionais (LIGO)'],
                },
            ],
        });
    }
}
