/**
 * Física 1 · Mecânica: lançamento oblíquo (sem resistência do ar).
 *   R = v₀² · sen(2θ) ÷ g      H = v₀² · sen² θ ÷ (2g)      t = 2 · v₀ · sen θ ÷ g
 *   x = v₀ · cos θ · t      y = v₀ · sen θ · t − g · t² ÷ 2      vᵧ = v₀ · sen θ − g · t
 */
class LancamentoObliquo extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad, graus } = CalculadoraDeFormulas;
        const sen = (a) => Math.sin(rad(a));
        const cos = (a) => Math.cos(rad(a));
        const v0 = () => p('v0', 'v₀', 'Velocidade de lançamento', 'm/s', '20');
        const th = () => p('th', 'θ', 'Ângulo com o chão', '°', '30');
        const g = () => p('g', 'g', 'Gravidade', 'm/s²', '10');
        super({
            id: 'lancamento-obliquo',
            area: 'fisica',
            nivel: 1,
            nome: 'Lançamento oblíquo',
            descricao: 'Alcance, altura máxima, tempo de voo e posição de um projétil lançado em ângulo, decompondo a velocidade em vₓ e vᵧ.',
            dica: 'O ângulo é medido a partir do chão (horizontal). Sem resistência do ar, com lançamento e chegada na mesma altura.',
            tipos: [
                {
                    id: 'alcance',
                    nome: 'Alcance: R = v₀² · sen(2θ) ÷ g',
                    formula: 'R = v₀² · sen(2θ) ÷ g',
                    variaveis: [p('R', 'R', 'Alcance horizontal', 'm', ''), v0(), th(), g()],
                    isolar: {
                        R: ['{v0}² · sen(2 · {th}°) ÷ {g}', (x) => (x.v0 ** 2 * sen(2 * x.th)) / x.g],
                        v0: ['√({R} · {g} ÷ sen(2 · {th}°))', (x) => Math.sqrt((x.R * x.g) / sen(2 * x.th))],
                        th: ['arcsen({R} · {g} ÷ {v0}²) ÷ 2', (x) => {
                            const s = (x.R * x.g) / x.v0 ** 2;
                            if (s > 1 + 1e-12) throw new ErroEntrada('Com essa velocidade, o projétil não alcança essa distância (o alcance máximo é v₀² ÷ g, a 45°).');
                            return graus(Math.asin(Math.min(1, s))) / 2;
                        }],
                    },
                    notas: ['Alcance máximo a 45°', 'Ângulos complementares (30° e 60°) dão o mesmo alcance'],
                    extras({ x, resultado, f }) {
                        const vx = x.v0 * cos(x.th);
                        const vy = x.v0 * sen(x.th);
                        resultado
                            .passo(`Componentes: vₓ = v₀ · cos θ = ${f(vx)} m/s; vᵧ = v₀ · sen θ = ${f(vy)} m/s`)
                            .passo(`Tempo de voo: t = 2 · vᵧ ÷ g = ${f((2 * vy) / x.g)} s; altura máxima: H = vᵧ² ÷ (2g) = ${f(vy ** 2 / (2 * x.g))} m`);
                    },
                },
                {
                    id: 'altura',
                    nome: 'Altura máxima: H = v₀² · sen² θ ÷ (2g)',
                    formula: 'H = v₀² · sen² θ ÷ (2g)',
                    variaveis: [p('H', 'H', 'Altura máxima', 'm', '5'), v0(), th(), g()],
                    isolar: {
                        H: ['{v0}² · (sen {th}°)² ÷ (2 · {g})', (x) => (x.v0 ** 2 * sen(x.th) ** 2) / (2 * x.g)],
                        v0: ['√(2 · {g} · {H}) ÷ sen {th}°', (x) => Math.sqrt(2 * x.g * x.H) / sen(x.th)],
                    },
                    notas: ['No ponto mais alto, vᵧ = 0 e só sobra vₓ'],
                },
                {
                    id: 'tempo',
                    nome: 'Tempo de voo: t = 2 · v₀ · sen θ ÷ g',
                    formula: 't = 2 · v₀ · sen θ ÷ g',
                    variaveis: [p('t', 't', 'Tempo de voo', 's', '2'), v0(), th(), g()],
                    isolar: {
                        t: ['2 · {v0} · sen {th}° ÷ {g}', (x) => (2 * x.v0 * sen(x.th)) / x.g],
                        v0: ['{t} · {g} ÷ (2 · sen {th}°)', (x) => (x.t * x.g) / (2 * sen(x.th))],
                    },
                    notas: ['Tempo de subida = tempo de descida = t ÷ 2'],
                },
                {
                    id: 'horizontal',
                    nome: 'Posição horizontal: x = v₀ · cos θ · t',
                    formula: 'x = v₀ · cos θ · t',
                    variaveis: [v('x', 'x', 'Posição horizontal', 'm', ''), v0(), th(), p('t', 't', 'Tempo', 's', '1')],
                    isolar: {
                        x: ['{v0} · cos {th}° · {t}', (x) => x.v0 * cos(x.th) * x.t],
                        t: ['{x} ÷ ({v0} · cos {th}°)', (x) => x.x / (x.v0 * cos(x.th))],
                    },
                    notas: ['Na horizontal o movimento é uniforme (MRU)'],
                },
                {
                    id: 'vertical',
                    nome: 'Posição vertical: y = v₀ · sen θ · t − g · t² ÷ 2',
                    formula: 'y = v₀ · sen θ · t − g · t² ÷ 2',
                    variaveis: [v('y', 'y', 'Altura no instante t', 'm', '5'), v0(), th(), g(), p('t', 't', 'Tempo', 's', '1')],
                    isolar: {
                        y: ['{v0} · sen {th}° · {t} − {g} · {t}² ÷ 2', (x) => x.v0 * sen(x.th) * x.t - (x.g * x.t ** 2) / 2],
                    },
                    notas: ['Na vertical o movimento é uniformemente variado (MRUV com a = −g)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Velocidade vertical nesse instante: vᵧ = v₀ · sen θ − g · t = ${f(x.v0 * sen(x.th) - x.g * x.t)} m/s`);
                    },
                },
            ],
        });
    }
}
