/**
 * Física 4 · Óptica e Ondas: refração da luz.
 *   n = c ÷ v      n₁ · sen θ₁ = n₂ · sen θ₂ (Snell)      sen L = n₂ ÷ n₁ (ângulo limite, n₁ > n₂)
 */
class Refracao extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad, graus } = CalculadoraDeFormulas;
        const sen = (angulo) => Math.sin(rad(angulo));
        /** arco-seno que avisa quando não existe (seno maior que 1). */
        const arcsen = (s) => {
            if (s > 1 + 1e-12 || s < -1 - 1e-12) {
                throw new ErroEntrada(`O seno daria ${Formatador.numero(s)}, que é maior que 1: não há refração. A luz sofre reflexão total.`);
            }
            return graus(Math.asin(Math.max(-1, Math.min(1, s))));
        };
        super({
            id: 'refracao',
            area: 'fisica',
            nivel: 2,
            nome: 'Refração da luz (lei de Snell)',
            descricao: 'Índice de refração (n = c ÷ v), lei de Snell-Descartes (n₁ · sen θ₁ = n₂ · sen θ₂) e ângulo limite da reflexão total.',
            dica: 'Os ângulos são medidos a partir da normal (a reta perpendicular à superfície), em graus. Ar: n ≅ 1; água: n ≅ 1,33; vidro: n ≅ 1,5.',
            tipos: [
                {
                    id: 'snell',
                    nome: 'Lei de Snell: n₁ · sen θ₁ = n₂ · sen θ₂',
                    formula: 'n₁ · sen θ₁ = n₂ · sen θ₂',
                    variaveis: [
                        v('t2', 'θ₂', 'Ângulo de refração', '°', '19,47'),
                        p('n1', 'n₁', 'Índice do meio 1 (de onde a luz vem)', '', '1'),
                        v('t1', 'θ₁', 'Ângulo de incidência', '°', '30'),
                        p('n2', 'n₂', 'Índice do meio 2 (para onde a luz vai)', '', '1,5'),
                    ],
                    isolar: {
                        t2: ['arcsen({n1} · sen {t1}° ÷ {n2})', (x) => arcsen((x.n1 * sen(x.t1)) / x.n2)],
                        t1: ['arcsen({n2} · sen {t2}° ÷ {n1})', (x) => arcsen((x.n2 * sen(x.t2)) / x.n1)],
                        n2: ['{n1} · sen {t1}° ÷ sen {t2}°', (x) => (x.n1 * sen(x.t1)) / sen(x.t2)],
                        n1: ['{n2} · sen {t2}° ÷ sen {t1}°', (x) => (x.n2 * sen(x.t2)) / sen(x.t1)],
                    },
                    notas: ['sen 30° = 0,5; sen 45° ≅ 0,707; sen 60° ≅ 0,866', 'Indo para um meio de n maior, o raio se aproxima da normal'],
                    extras({ x, resultado }) {
                        if (x.n1 !== x.n2) {
                            resultado.passo(`Como n₂ ${x.n2 > x.n1 ? '> n₁, o raio se aproxima da normal (θ₂ < θ₁)' : '< n₁, o raio se afasta da normal (θ₂ > θ₁)'}.`, null);
                        }
                    },
                },
                {
                    id: 'indice',
                    nome: 'Índice de refração: n = c ÷ v',
                    formula: 'n = c ÷ v',
                    variaveis: [p('n', 'n', 'Índice de refração', '', '1,5'), p('c', 'c', 'Velocidade da luz no vácuo', 'm/s', '3 × 10^8'), p('v', 'v', 'Velocidade da luz no meio', 'm/s', '2 × 10^8')],
                    isolar: {
                        n: ['{c} ÷ {v}', (x) => x.c / x.v],
                        v: ['{c} ÷ {n}', (x) => x.c / x.n],
                    },
                    notas: ['c ≅ 3 × 10⁸ m/s (300.000 km/s)', 'Quanto maior o índice, mais devagar a luz anda no meio'],
                },
                {
                    id: 'limite',
                    nome: 'Ângulo limite: sen L = n₂ ÷ n₁',
                    formula: 'sen L = n₂ ÷ n₁ (com n₁ > n₂)',
                    variaveis: [v('L', 'L', 'Ângulo limite', '°', ''), p('nmaior', 'n₁', 'Índice do meio de onde a luz vem (o maior)', '', '1,5'), p('nmenor', 'n₂', 'Índice do outro meio (o menor)', '', '1')],
                    isolar: {
                        L: ['arcsen({nmenor} ÷ {nmaior})', (x) => arcsen(x.nmenor / x.nmaior)],
                    },
                    notas: ['Reflexão total: a luz vai do meio de n maior para o de n menor com ângulo maior que L (fibra óptica)'],
                    validar(x) {
                        if (x.nmenor >= x.nmaior) throw new ErroEntrada('Só existe ângulo limite quando a luz vai do meio de índice maior (n₁) para o de índice menor (n₂).');
                    },
                },
            ],
        });
    }
}
