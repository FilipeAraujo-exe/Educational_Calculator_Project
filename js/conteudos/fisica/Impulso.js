/**
 * Física 1 · Mecânica: quantidade de movimento e impulso.
 *   Q = m · v      I = F · Δt      I = m · v − m · v₀
 */
class Impulso extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'impulso',
            area: 'fisica',
            nivel: 1,
            nome: 'Quantidade de movimento e impulso',
            descricao: 'Quantidade de movimento (Q = m · v), impulso de uma força (I = F · Δt) e teorema do impulso (I = ΔQ).',
            dica: 'Use kg, m/s, N e s. Velocidade negativa quer dizer movimento no sentido contrário.',
            tipos: [
                {
                    id: 'quantidade',
                    nome: 'Quantidade de movimento: Q = m · v',
                    formula: 'Q = m · v',
                    variaveis: [v('Q', 'Q', 'Quantidade de movimento', 'kg·m/s', '60'), p('m', 'm', 'Massa', 'kg', '3'), v('v', 'v', 'Velocidade', 'm/s', '20')],
                    isolar: {
                        Q: ['{m} · {v}', (x) => x.m * x.v],
                        v: ['{Q} ÷ {m}', (x) => x.Q / x.m],
                        m: ['{Q} ÷ {v}', (x) => x.Q / x.v],
                    },
                    notas: ['Num sistema isolado (colisões, explosões), a quantidade de movimento total se conserva'],
                },
                {
                    id: 'impulso',
                    nome: 'Impulso: I = F · Δt',
                    formula: 'I = F · Δt',
                    variaveis: [v('I', 'I', 'Impulso', 'N·s', '40'), v('F', 'F', 'Força', 'N', '200'), p('dt', 'Δt', 'Tempo de contato', 's', '0,2')],
                    isolar: {
                        I: ['{F} · {dt}', (x) => x.F * x.dt],
                        F: ['{I} ÷ {dt}', (x) => x.I / x.dt],
                        dt: ['{I} ÷ {F}', (x) => x.I / x.F],
                    },
                    notas: ['Airbag e colchão: aumentam o tempo de contato e diminuem a força'],
                },
                {
                    id: 'teorema',
                    nome: 'Teorema do impulso: I = m · v − m · v₀',
                    formula: 'I = m · v − m · v₀',
                    variaveis: [v('I', 'I', 'Impulso', 'N·s', '30'), p('m', 'm', 'Massa', 'kg', '0,5'), v('v', 'v', 'Velocidade final', 'm/s', '40'), v('v0', 'v₀', 'Velocidade inicial', 'm/s', '−20')],
                    isolar: {
                        I: ['{m} · {v} − {m} · {v0}', (x) => x.m * x.v - x.m * x.v0],
                        v: ['({I} + {m} · {v0}) ÷ {m}', (x) => (x.I + x.m * x.v0) / x.m],
                        v0: ['({m} · {v} − {I}) ÷ {m}', (x) => (x.m * x.v - x.I) / x.m],
                        m: ['{I} ÷ ({v} − {v0})', (x) => x.I / (x.v - x.v0)],
                    },
                    notas: ['O impulso é igual à variação da quantidade de movimento: I = ΔQ'],
                },
                {
                    id: 'inelastica',
                    nome: 'Colisão inelástica (grudam): v = (m₁ · v₁ + m₂ · v₂) ÷ (m₁ + m₂)',
                    formula: 'v = (m₁ · v₁ + m₂ · v₂) ÷ (m₁ + m₂)',
                    variaveis: [v('vf', 'v', 'Velocidade depois (juntos)', 'm/s', '4'), p('m1', 'm₁', 'Massa 1', 'kg', '2'), v('v1', 'v₁', 'Velocidade 1 antes', 'm/s', '6'), p('m2', 'm₂', 'Massa 2', 'kg', '1'), v('v2', 'v₂', 'Velocidade 2 antes', 'm/s', '0')],
                    isolar: {
                        vf: ['({m1} · {v1} + {m2} · {v2}) ÷ ({m1} + {m2})', (x) => (x.m1 * x.v1 + x.m2 * x.v2) / (x.m1 + x.m2)],
                        v1: ['(({m1} + {m2}) · {vf} − {m2} · {v2}) ÷ {m1}', (x) => ((x.m1 + x.m2) * x.vf - x.m2 * x.v2) / x.m1],
                    },
                    notas: ['Vem da conservação da quantidade de movimento: Q antes = Q depois', 'Na colisão perfeitamente inelástica, parte da energia cinética se perde'],
                    extras({ x, resultado, f }) {
                        const antes = (x.m1 * x.v1 ** 2 + x.m2 * x.v2 ** 2) / 2;
                        const depois = ((x.m1 + x.m2) * x.vf ** 2) / 2;
                        resultado.passo(`Energia cinética: antes ${f(antes)} J; depois ${f(depois)} J; perdida ${f(antes - depois)} J`);
                    },
                },
                {
                    id: 'elastica',
                    nome: 'Colisão elástica (1D): v₁′ = (m₁ − m₂) · v₁ ÷ (m₁ + m₂) + 2 · m₂ · v₂ ÷ (m₁ + m₂)',
                    formula: 'v₁′ = (m₁ − m₂) · v₁ ÷ (m₁ + m₂) + 2 · m₂ · v₂ ÷ (m₁ + m₂)',
                    variaveis: [v('v1f', 'v₁′', 'Velocidade do corpo 1 depois', 'm/s', ''), p('m1', 'm₁', 'Massa 1', 'kg', '2'), v('v1', 'v₁', 'Velocidade 1 antes', 'm/s', '6'), p('m2', 'm₂', 'Massa 2', 'kg', '1'), v('v2', 'v₂', 'Velocidade 2 antes', 'm/s', '0')],
                    isolar: {
                        v1f: ['({m1} − {m2}) · {v1} ÷ ({m1} + {m2}) + 2 · {m2} · {v2} ÷ ({m1} + {m2})', (x) => ((x.m1 - x.m2) * x.v1) / (x.m1 + x.m2) + (2 * x.m2 * x.v2) / (x.m1 + x.m2)],
                    },
                    notas: ['Na colisão elástica, conservam-se a quantidade de movimento e a energia cinética', 'Massas iguais: os corpos trocam de velocidade'],
                    extras({ x, resultado, f }) {
                        const v2f = (2 * x.m1 * x.v1 + (x.m2 - x.m1) * x.v2) / (x.m1 + x.m2);
                        resultado.passo(`Corpo 2 depois: v₂′ = 2 · m₁ · v₁ ÷ (m₁ + m₂) + (m₂ − m₁) · v₂ ÷ (m₁ + m₂) = ${f(v2f)} m/s`);
                    },
                },
                {
                    id: 'restituicao',
                    nome: 'Coeficiente de restituição: e = (v₂′ − v₁′) ÷ (v₁ − v₂)',
                    formula: 'e = (v₂′ − v₁′) ÷ (v₁ − v₂)',
                    variaveis: [v('e', 'e', 'Coeficiente de restituição', '', ''), v('v2f', 'v₂′', 'Velocidade 2 depois', 'm/s', '5'), v('v1f', 'v₁′', 'Velocidade 1 depois', 'm/s', '2'), v('v1', 'v₁', 'Velocidade 1 antes', 'm/s', '6'), v('v2', 'v₂', 'Velocidade 2 antes', 'm/s', '0')],
                    isolar: {
                        e: ['({v2f} − {v1f}) ÷ ({v1} − {v2})', (x) => (x.v2f - x.v1f) / (x.v1 - x.v2)],
                    },
                    notas: ['e = velocidade de afastamento ÷ velocidade de aproximação', 'e = 1: elástica; 0 < e < 1: parcialmente elástica; e = 0: perfeitamente inelástica'],
                    extras({ x, resultado }) {
                        const tipo = Math.abs(x.e - 1) < 1e-9 ? 'elástica' : Math.abs(x.e) < 1e-9 ? 'perfeitamente inelástica' : x.e > 0 && x.e < 1 ? 'parcialmente elástica' : 'impossível sem fonte de energia (confira os dados)';
                        resultado.passo(`Colisão ${tipo}.`, null);
                    },
                },
            ],
        });
    }
}
