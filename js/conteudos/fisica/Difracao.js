/**
 * Física 4 · Óptica e Ondas: difração.
 *   a · sen θ = m · λ (escuros)      sen θ = 1,22 · λ ÷ D      d · sen θ = m · λ (rede)      R = λ ÷ Δλ = m · N      2 · d · sen θ = m · λ (Bragg)
 */
class Difracao extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { graus, rad } = CalculadoraDeFormulas;
        const arcsen = (s) => {
            if (Math.abs(s) > 1) throw new ErroEntrada('Esse máximo ou mínimo não existe: o seno passaria de 1. Use uma ordem m menor.');
            return graus(Math.asin(s));
        };
        const lambda = (padrao = '600 × 10^-9') => p('l', 'λ', 'Comprimento de onda', 'm', padrao);
        const ordem = () => p('m', 'm', 'Ordem (1, 2, 3...)', '', '1');
        super({
            id: 'difracao',
            area: 'fisica',
            nivel: 2,
            nome: 'Difração (fenda, rede e raios X)',
            descricao: 'Mínimos da fenda simples, abertura circular e critério de Rayleigh, rede de difração, poder de resolução e lei de Bragg para raios X.',
            dica: 'Use metros: 600 nm = 600 × 10^-9 m. Rede com 500 linhas por mm: d = 1 mm ÷ 500 = 2 × 10^-6 m.',
            tipos: [
                {
                    id: 'fenda',
                    nome: 'Fenda simples (escuros): a · sen θ = m · λ',
                    formula: 'a · sen θ = m · λ',
                    variaveis: [v('th', 'θ', 'Ângulo do mínimo', '°', ''), p('a', 'a', 'Largura da fenda', 'm', '5 × 10^-6'), ordem(), lambda()],
                    isolar: {
                        th: ['arcsen({m} · {l} ÷ {a})', (x) => arcsen((x.m * x.l) / x.a)],
                        a: ['{m} · {l} ÷ sen {th}°', (x) => (x.m * x.l) / Math.sin(rad(x.th))],
                    },
                    notas: ['O máximo central (θ = 0) é o mais largo e brilhante', 'Fenda mais estreita: a luz se espalha mais'],
                },
                {
                    id: 'circular',
                    nome: 'Abertura circular (Rayleigh): sen θ = 1,22 · λ ÷ D',
                    formula: 'sen θ<sub>R</sub> = 1,22 · λ ÷ D',
                    variaveis: [v('th', 'θ', 'Menor ângulo que se distingue', '°', ''), lambda('550 × 10^-9'), p('D', 'D', 'Diâmetro da abertura (lente, pupila)', 'm', '0,005')],
                    isolar: {
                        th: ['arcsen(1,22 · {l} ÷ {D})', (x) => arcsen((1.22 * x.l) / x.D)],
                        D: ['1,22 · {l} ÷ sen {th}°', (x) => (1.22 * x.l) / Math.sin(rad(x.th))],
                    },
                    notas: ['Critério de Rayleigh: dois pontos se separam quando o centro de um cai no primeiro mínimo do outro', 'Exemplo: pupila de 5 mm', 'Telescópio maior enxerga mais detalhes'],
                    extras({ x, resultado }) {
                        resultado.passo(`Em radianos: θ ≅ ${CalculadoraDeFormulas.numero(rad(x.th))} rad`);
                    },
                },
                {
                    id: 'rede',
                    nome: 'Rede de difração: d · sen θ = m · λ',
                    formula: 'd · sen θ = m · λ',
                    variaveis: [v('th', 'θ', 'Ângulo do máximo', '°', ''), p('d', 'd', 'Distância entre as linhas', 'm', '2 × 10^-6'), ordem(), lambda()],
                    isolar: {
                        th: ['arcsen({m} · {l} ÷ {d})', (x) => arcsen((x.m * x.l) / x.d)],
                        l: ['{d} · sen {th}° ÷ {m}', (x) => (x.d * Math.sin(rad(x.th))) / x.m],
                        d: ['{m} · {l} ÷ sen {th}°', (x) => (x.m * x.l) / Math.sin(rad(x.th))],
                    },
                    notas: ['É o que separa as cores num CD ou num espectroscópio', 'd = 1 ÷ (linhas por metro)'],
                },
                {
                    id: 'resolucao',
                    nome: 'Poder de resolução: R = λ ÷ Δλ = m · N',
                    formula: 'R = λ ÷ Δλ = m · N',
                    variaveis: [p('dl', 'Δλ', 'Menor diferença de λ que se separa', 'm', ''), lambda('589 × 10^-9'), ordem(), p('N', 'N', 'Linhas iluminadas da rede', '', '1000')],
                    isolar: {
                        dl: ['{l} ÷ ({m} · {N})', (x) => x.l / (x.m * x.N)],
                        N: ['{l} ÷ ({m} · {dl})', (x) => x.l / (x.m * x.dl)],
                    },
                    notas: ['Exemplo: separar as duas linhas amarelas do sódio (589,0 e 589,6 nm) precisa de Δλ ≤ 0,6 nm'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em nanômetros: Δλ = ${f(x.dl * 1e9)} nm; R = m · N = ${f(x.m * x.N)}`);
                    },
                },
                {
                    id: 'bragg',
                    nome: 'Lei de Bragg (raios X): 2 · d · sen θ = m · λ',
                    formula: '2 · d · sen θ = m · λ',
                    variaveis: [p('d', 'd', 'Distância entre os planos do cristal', 'm', ''), ordem(), lambda('1,5 × 10^-10'), v('th', 'θ', 'Ângulo com os planos', '°', '20')],
                    isolar: {
                        d: ['{m} · {l} ÷ (2 · sen {th}°)', (x) => (x.m * x.l) / (2 * Math.sin(rad(x.th)))],
                        th: ['arcsen({m} · {l} ÷ (2 · {d}))', (x) => arcsen((x.m * x.l) / (2 * x.d))],
                        l: ['2 · {d} · sen {th}° ÷ {m}', (x) => (2 * x.d * Math.sin(rad(x.th))) / x.m],
                    },
                    notas: ['Foi assim que se descobriu a forma do DNA', 'θ é medido a partir dos planos, não da normal'],
                },
            ],
        });
    }
}
