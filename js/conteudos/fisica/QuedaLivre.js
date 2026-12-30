/**
 * Física 1 · Mecânica: queda livre e lançamento vertical (sem resistência do ar).
 *   h = g · t² ÷ 2      v = g · t      v = √(2 · g · h)      H = v₀² ÷ (2 · g)
 */
class QuedaLivre extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const g = () => p('g', 'g', 'Gravidade', 'm/s²', '10');
        const notas = ['Na Terra, g ≅ 9,8 m/s² (nas questões, quase sempre 10 m/s²)', 'Sem o ar, todos os corpos caem com a mesma aceleração'];
        super({
            id: 'queda-livre',
            area: 'fisica',
            nivel: 1,
            nome: 'Queda livre e lançamento vertical',
            descricao: 'Altura, tempo de queda e velocidade na queda livre, e altura máxima no lançamento vertical para cima.',
            dica: 'Desprezando a resistência do ar. Use metros, segundos e g = 10 m/s², a não ser que a questão dê outro valor.',
            tipos: [
                {
                    id: 'altura',
                    nome: 'Altura e tempo de queda: h = g · t² ÷ 2',
                    formula: 'h = g · t² ÷ 2',
                    variaveis: [p('h', 'h', 'Altura', 'm', '45'), g(), p('t', 't', 'Tempo de queda', 's', '3')],
                    isolar: {
                        h: ['{g} · {t}² ÷ 2', (x) => (x.g * x.t ** 2) / 2],
                        t: ['√(2 · {h} ÷ {g})', (x) => Math.sqrt((2 * x.h) / x.g)],
                        g: ['2 · {h} ÷ {t}²', (x) => (2 * x.h) / x.t ** 2],
                    },
                    notas,
                    extras({ x, resultado, f }) {
                        resultado.passo(`Velocidade ao chegar ao chão: v = g · t = ${f(x.g)} · ${f(x.t)} = ${f(x.g * x.t)} m/s`);
                    },
                },
                {
                    id: 'velocidade',
                    nome: 'Velocidade e tempo: v = g · t',
                    formula: 'v = g · t',
                    variaveis: [p('v', 'v', 'Velocidade', 'm/s', '30'), g(), p('t', 't', 'Tempo de queda', 's', '3')],
                    isolar: {
                        v: ['{g} · {t}', (x) => x.g * x.t],
                        t: ['{v} ÷ {g}', (x) => x.v / x.g],
                        g: ['{v} ÷ {t}', (x) => x.v / x.t],
                    },
                    notas,
                },
                {
                    id: 'torricelli',
                    nome: 'Velocidade e altura: v = √(2 · g · h)',
                    formula: 'v = √(2 · g · h)',
                    variaveis: [p('v', 'v', 'Velocidade ao chegar ao chão', 'm/s', '20'), g(), p('h', 'h', 'Altura', 'm', '20')],
                    isolar: {
                        v: ['√(2 · {g} · {h})', (x) => Math.sqrt(2 * x.g * x.h)],
                        h: ['{v}² ÷ (2 · {g})', (x) => x.v ** 2 / (2 * x.g)],
                    },
                    notas: ['Vem de Torricelli: v² = v₀² + 2 · g · h, com v₀ = 0'],
                },
                {
                    id: 'subida',
                    nome: 'Lançamento para cima: H = v₀² ÷ (2 · g)',
                    formula: 'H = v₀² ÷ (2 · g)',
                    variaveis: [p('H', 'H', 'Altura máxima', 'm', '20'), p('v0', 'v₀', 'Velocidade de lançamento', 'm/s', '20'), g()],
                    isolar: {
                        H: ['{v0}² ÷ (2 · {g})', (x) => x.v0 ** 2 / (2 * x.g)],
                        v0: ['√(2 · {g} · {H})', (x) => Math.sqrt(2 * x.g * x.H)],
                    },
                    notas: ['Tempo de subida: t = v₀ ÷ g (no ponto mais alto, v = 0)', 'Tempo total no ar: 2 · t (a descida leva o mesmo tempo)'],
                    extras({ x, resultado, f }) {
                        const t = x.v0 / x.g;
                        resultado
                            .passo(`Tempo de subida: t = v₀ ÷ g = ${f(x.v0)} ÷ ${f(x.g)} = ${f(t)} s`)
                            .passo(`Tempo total no ar: 2 · ${f(t)} = ${f(2 * t)} s`);
                    },
                },
            ],
        });
    }
}
