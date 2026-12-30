/**
 * Física 1 · Mecânica: velocidade média e movimento uniforme (MRU).
 *   v = Δs ÷ Δt      s = s₀ + v · t
 */
class Mru extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'mru',
            area: 'fisica',
            nivel: 1,
            nome: 'Velocidade média e MRU',
            descricao: 'Velocidade média, distância e tempo (v = Δs ÷ Δt) e a função horária do movimento uniforme (s = s₀ + v · t).',
            dica: 'Use unidades que combinam: metros e segundos dão m/s; quilômetros e horas dão km/h. De km/h para m/s, divida por 3,6.',
            tipos: [
                {
                    id: 'velocidade',
                    nome: 'Velocidade média: v = Δs ÷ Δt',
                    formula: 'v = Δs ÷ Δt',
                    variaveis: [
                        v('v', 'v', 'Velocidade média', 'm/s', '5'),
                        v('ds', 'Δs', 'Distância percorrida', 'm', '100'),
                        p('dt', 'Δt', 'Tempo', 's', '20'),
                    ],
                    isolar: {
                        v: ['{ds} ÷ {dt}', (x) => x.ds / x.dt],
                        ds: ['{v} · {dt}', (x) => x.v * x.dt],
                        dt: ['{ds} ÷ {v}', (x) => x.ds / x.v],
                    },
                    notas: ['km/h → m/s: divida por 3,6; m/s → km/h: multiplique por 3,6'],
                    extras({ x, incognita, resultado, f }) {
                        if (incognita === 'v') {
                            resultado.passo(`Se a distância está em metros e o tempo em segundos, em km/h fica: ${f(x.v)} × 3,6 = ${f(x.v * 3.6)} km/h`);
                        }
                    },
                },
                {
                    id: 'funcao',
                    nome: 'Função horária: s = s₀ + v · t',
                    formula: 's = s₀ + v · t',
                    variaveis: [
                        v('s', 's', 'Posição final', 'm', '30'),
                        v('s0', 's₀', 'Posição inicial', 'm', '10'),
                        v('v', 'v', 'Velocidade', 'm/s', '4'),
                        v('t', 't', 'Tempo', 's', '5'),
                    ],
                    isolar: {
                        s: ['{s0} + {v} · {t}', (x) => x.s0 + x.v * x.t],
                        s0: ['{s} − {v} · {t}', (x) => x.s - x.v * x.t],
                        v: ['({s} − {s0}) ÷ {t}', (x) => (x.s - x.s0) / x.t],
                        t: ['({s} − {s0}) ÷ {v}', (x) => (x.s - x.s0) / x.v],
                    },
                    notas: ['v > 0: movimento progressivo; v < 0: movimento retrógrado'],
                    extras({ x, resultado }) {
                        if (x.v !== 0) {
                            resultado.passo(`Como v ${x.v > 0 ? '> 0, o movimento é progressivo (a posição aumenta)' : '< 0, o movimento é retrógrado (a posição diminui)'}.`, null);
                        }
                    },
                },
                {
                    id: 'relativa',
                    nome: 'Velocidade relativa: v_PA = v_PB + v_BA',
                    formula: 'v<sub>PA</sub> = v<sub>PB</sub> + v<sub>BA</sub>',
                    variaveis: [
                        v('vpa', 'v(P em A)', 'Velocidade de P vista de A (o chão)', 'm/s', '6'),
                        v('vpb', 'v(P em B)', 'Velocidade de P vista de B (o trem)', 'm/s', '1'),
                        v('vba', 'v(B em A)', 'Velocidade de B vista de A', 'm/s', '5'),
                    ],
                    isolar: {
                        vpa: ['{vpb} + {vba}', (x) => x.vpb + x.vba],
                        vpb: ['{vpa} − {vba}', (x) => x.vpa - x.vba],
                        vba: ['{vpa} − {vpb}', (x) => x.vpa - x.vpb],
                    },
                    notas: ['Ex.: pessoa andando a 1 m/s dentro de um trem a 5 m/s: 6 m/s para quem está no chão', 'Sentido contrário: use velocidade negativa'],
                },
            ],
        });
    }
}
