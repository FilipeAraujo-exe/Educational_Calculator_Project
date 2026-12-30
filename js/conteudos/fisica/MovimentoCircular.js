/**
 * Física 1 · Mecânica: movimento circular uniforme (MCU) e força centrípeta.
 *   v = 2π · r ÷ T      ω = 2π ÷ T      v = ω · r      a꜀ = v² ÷ r      F꜀ = m · v² ÷ r      tg θ = v² ÷ (r · g)
 */
class MovimentoCircular extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const { rad, graus } = CalculadoraDeFormulas;
        super({
            id: 'circular',
            area: 'fisica',
            nivel: 1,
            nome: 'Movimento circular e força centrípeta',
            descricao: 'Período, frequência, velocidade angular e linear do movimento circular uniforme, aceleração e força centrípeta e curva inclinada.',
            dica: 'Use metros, segundos e radianos. Frequência em rpm: divida por 60 para ter hertz (Hz).',
            tipos: [
                {
                    id: 'velocidade',
                    nome: 'Velocidade linear: v = 2π · r ÷ T',
                    formula: 'v = 2π · r ÷ T',
                    variaveis: [p('v', 'v', 'Velocidade linear', 'm/s', ''), p('r', 'r', 'Raio', 'm', '2'), p('T', 'T', 'Período (tempo de uma volta)', 's', '2')],
                    isolar: {
                        v: ['2π · {r} ÷ {T}', (x) => (2 * Math.PI * x.r) / x.T],
                        T: ['2π · {r} ÷ {v}', (x) => (2 * Math.PI * x.r) / x.v],
                        r: ['{v} · {T} ÷ 2π', (x) => (x.v * x.T) / (2 * Math.PI)],
                    },
                    notas: ['f = 1 ÷ T (voltas por segundo); rpm ÷ 60 = Hz'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Frequência: f = 1 ÷ T = ${f(1 / x.T)} Hz; velocidade angular: ω = 2π ÷ T = ${f((2 * Math.PI) / x.T)} rad/s`);
                    },
                },
                {
                    id: 'angular',
                    nome: 'Velocidade angular: v = ω · r',
                    formula: 'v = ω · r',
                    variaveis: [p('v', 'v', 'Velocidade linear', 'm/s', '10'), p('w', 'ω', 'Velocidade angular', 'rad/s', '5'), p('r', 'r', 'Raio', 'm', '2')],
                    isolar: {
                        v: ['{w} · {r}', (x) => x.w * x.r],
                        w: ['{v} ÷ {r}', (x) => x.v / x.r],
                        r: ['{v} ÷ {w}', (x) => x.v / x.w],
                    },
                    notas: ['ω = 2π ÷ T = 2π · f', 'Engrenagens ligadas por correia têm a mesma v; no mesmo eixo, a mesma ω'],
                },
                {
                    id: 'centripeta',
                    nome: 'Aceleração centrípeta: a꜀ = v² ÷ r',
                    formula: 'a꜀ = v² ÷ r',
                    variaveis: [p('ac', 'a꜀', 'Aceleração centrípeta', 'm/s²', '50'), p('v', 'v', 'Velocidade', 'm/s', '10'), p('r', 'r', 'Raio', 'm', '2')],
                    isolar: {
                        ac: ['{v}² ÷ {r}', (x) => x.v ** 2 / x.r],
                        v: ['√({ac} · {r})', (x) => Math.sqrt(x.ac * x.r)],
                        r: ['{v}² ÷ {ac}', (x) => x.v ** 2 / x.ac],
                    },
                    notas: ['Também vale a꜀ = ω² · r', 'Aponta sempre para o centro da curva'],
                },
                {
                    id: 'forca',
                    nome: 'Força centrípeta: F꜀ = m · v² ÷ r',
                    formula: 'F꜀ = m · v² ÷ r',
                    variaveis: [p('F', 'F꜀', 'Força centrípeta', 'N', '4000'), p('m', 'm', 'Massa', 'kg', '1000'), p('v', 'v', 'Velocidade', 'm/s', '10'), p('r', 'r', 'Raio da curva', 'm', '25')],
                    isolar: {
                        F: ['{m} · {v}² ÷ {r}', (x) => (x.m * x.v ** 2) / x.r],
                        v: ['√({F} · {r} ÷ {m})', (x) => Math.sqrt((x.F * x.r) / x.m)],
                        r: ['{m} · {v}² ÷ {F}', (x) => (x.m * x.v ** 2) / x.F],
                        m: ['{F} · {r} ÷ {v}²', (x) => (x.F * x.r) / x.v ** 2],
                    },
                    notas: ['Não é uma força nova: é a resultante que aponta para o centro (atrito, tração, normal...)', 'Carro na curva plana: v máxima = √(μ · g · r)'],
                },
                {
                    id: 'curva',
                    nome: 'Curva inclinada sem atrito: tg θ = v² ÷ (r · g)',
                    formula: 'tg θ = v² ÷ (r · g)',
                    variaveis: [p('th', 'θ', 'Inclinação da pista', '°', ''), p('v', 'v', 'Velocidade', 'm/s', '20'), p('r', 'r', 'Raio da curva', 'm', '100'), p('g', 'g', 'Gravidade', 'm/s²', '10')],
                    isolar: {
                        th: ['arctg({v}² ÷ ({r} · {g}))', (x) => graus(Math.atan(x.v ** 2 / (x.r * x.g)))],
                        v: ['√({r} · {g} · tg {th}°)', (x) => Math.sqrt(x.r * x.g * Math.tan(rad(x.th)))],
                        r: ['{v}² ÷ ({g} · tg {th}°)', (x) => x.v ** 2 / (x.g * Math.tan(rad(x.th)))],
                    },
                    notas: ['É por isso que as pistas de corrida são inclinadas nas curvas'],
                },
            ],
        });
    }
}
