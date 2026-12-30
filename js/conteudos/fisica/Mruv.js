/**
 * Física 1 · Mecânica: movimento uniformemente variado (MRUV).
 *   a = Δv ÷ Δt      v = v₀ + a · t      s = s₀ + v₀ · t + a · t² ÷ 2      v² = v₀² + 2 · a · Δs
 */
class Mruv extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'mruv',
            area: 'fisica',
            nivel: 1,
            nome: 'MRUV (movimento acelerado)',
            descricao: 'Aceleração, função horária da velocidade e da posição e equação de Torricelli do movimento uniformemente variado.',
            dica: 'Use o Sistema Internacional: metros (m), segundos (s), m/s e m/s². Aceleração negativa quer dizer que está freando.',
            tipos: [
                {
                    id: 'aceleracao',
                    nome: 'Aceleração média: a = Δv ÷ Δt',
                    formula: 'a = Δv ÷ Δt',
                    variaveis: [
                        v('a', 'a', 'Aceleração', 'm/s²', '2'),
                        v('dv', 'Δv', 'Variação da velocidade', 'm/s', '20'),
                        p('dt', 'Δt', 'Tempo', 's', '10'),
                    ],
                    isolar: {
                        a: ['{dv} ÷ {dt}', (x) => x.dv / x.dt],
                        dv: ['{a} · {dt}', (x) => x.a * x.dt],
                        dt: ['{dv} ÷ {a}', (x) => x.dv / x.a],
                    },
                    notas: ['Δv = v − v₀ (velocidade final − velocidade inicial)'],
                },
                {
                    id: 'velocidade',
                    nome: 'Velocidade: v = v₀ + a · t',
                    formula: 'v = v₀ + a · t',
                    variaveis: [
                        v('v', 'v', 'Velocidade final', 'm/s', '14'),
                        v('v0', 'v₀', 'Velocidade inicial', 'm/s', '2'),
                        v('a', 'a', 'Aceleração', 'm/s²', '3'),
                        v('t', 't', 'Tempo', 's', '4'),
                    ],
                    isolar: {
                        v: ['{v0} + {a} · {t}', (x) => x.v0 + x.a * x.t],
                        v0: ['{v} − {a} · {t}', (x) => x.v - x.a * x.t],
                        a: ['({v} − {v0}) ÷ {t}', (x) => (x.v - x.v0) / x.t],
                        t: ['({v} − {v0}) ÷ {a}', (x) => (x.v - x.v0) / x.a],
                    },
                },
                {
                    id: 'posicao',
                    nome: 'Posição: s = s₀ + v₀ · t + a · t² ÷ 2',
                    formula: 's = s₀ + v₀ · t + a · t² ÷ 2',
                    variaveis: [
                        v('s', 's', 'Posição final', 'm', '32'),
                        v('s0', 's₀', 'Posição inicial', 'm', '0'),
                        v('v0', 'v₀', 'Velocidade inicial', 'm/s', '2'),
                        v('a', 'a', 'Aceleração', 'm/s²', '3'),
                        v('t', 't', 'Tempo', 's', '4'),
                    ],
                    isolar: {
                        s: ['{s0} + {v0} · {t} + {a} · {t}² ÷ 2', (x) => x.s0 + x.v0 * x.t + (x.a * x.t ** 2) / 2],
                        s0: ['{s} − {v0} · {t} − {a} · {t}² ÷ 2', (x) => x.s - x.v0 * x.t - (x.a * x.t ** 2) / 2],
                        v0: ['({s} − {s0} − {a} · {t}² ÷ 2) ÷ {t}', (x) => (x.s - x.s0 - (x.a * x.t ** 2) / 2) / x.t],
                        a: ['2 · ({s} − {s0} − {v0} · {t}) ÷ {t}²', (x) => (2 * (x.s - x.s0 - x.v0 * x.t)) / x.t ** 2],
                    },
                    notas: ['Para achar o tempo, use a velocidade (v = v₀ + a · t) ou Torricelli e depois esta fórmula'],
                },
                {
                    id: 'torricelli',
                    nome: 'Torricelli: v² = v₀² + 2 · a · Δs',
                    formula: 'v² = v₀² + 2 · a · Δs',
                    variaveis: [
                        v('v', 'v', 'Velocidade final', 'm/s', '8'),
                        v('v0', 'v₀', 'Velocidade inicial', 'm/s', '4'),
                        v('a', 'a', 'Aceleração', 'm/s²', '2'),
                        v('ds', 'Δs', 'Deslocamento', 'm', '12'),
                    ],
                    isolar: {
                        v: ['√({v0}² + 2 · {a} · {ds})', (x) => Math.sqrt(x.v0 ** 2 + 2 * x.a * x.ds)],
                        v0: ['√({v}² − 2 · {a} · {ds})', (x) => Math.sqrt(x.v ** 2 - 2 * x.a * x.ds)],
                        a: ['({v}² − {v0}²) ÷ (2 · {ds})', (x) => (x.v ** 2 - x.v0 ** 2) / (2 * x.ds)],
                        ds: ['({v}² − {v0}²) ÷ (2 · {a})', (x) => (x.v ** 2 - x.v0 ** 2) / (2 * x.a)],
                    },
                    notas: ['Torricelli não usa o tempo: serve quando a questão não fala em tempo', 'Freando até parar: v = 0'],
                },
                {
                    id: 'media',
                    nome: 'Pela velocidade média: Δs = (v₀ + v) · t ÷ 2',
                    formula: 'Δs = (v₀ + v) · t ÷ 2',
                    variaveis: [v('ds', 'Δs', 'Deslocamento', 'm', '32'), v('v0', 'v₀', 'Velocidade inicial', 'm/s', '2'), v('v', 'v', 'Velocidade final', 'm/s', '14'), p('t', 't', 'Tempo', 's', '4')],
                    isolar: {
                        ds: ['({v0} + {v}) · {t} ÷ 2', (x) => ((x.v0 + x.v) * x.t) / 2],
                        t: ['2 · {ds} ÷ ({v0} + {v})', (x) => (2 * x.ds) / (x.v0 + x.v)],
                        v: ['2 · {ds} ÷ {t} − {v0}', (x) => (2 * x.ds) / x.t - x.v0],
                        v0: ['2 · {ds} ÷ {t} − {v}', (x) => (2 * x.ds) / x.t - x.v],
                    },
                    notas: ['No MRUV, a velocidade média é a média das velocidades: (v₀ + v) ÷ 2', 'Serve quando a questão não dá a aceleração'],
                },
            ],
        });
    }
}
