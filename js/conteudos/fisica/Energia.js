/**
 * Física 1 · Mecânica: trabalho, energia e potência.
 *   Ec = m · v² ÷ 2      Ep = m · g · h      Ee = k · x² ÷ 2      τ = F · d · cos θ      P = τ ÷ Δt
 */
class Energia extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        const { rad } = CalculadoraDeFormulas;
        super({
            id: 'energia',
            area: 'fisica',
            nivel: 1,
            nome: 'Trabalho, energia e potência',
            descricao: 'Energia cinética, potencial gravitacional e elástica, trabalho de uma força e potência, com a fórmula isolada.',
            dica: 'Use kg, m, m/s, N e s: assim a energia e o trabalho saem em joules (J) e a potência em watts (W).',
            tipos: [
                {
                    id: 'cinetica',
                    nome: 'Energia cinética: Ec = m · v² ÷ 2',
                    formula: 'Ec = m · v² ÷ 2',
                    variaveis: [p('Ec', 'Ec', 'Energia cinética', 'J', '100'), p('m', 'm', 'Massa', 'kg', '2'), p('v', 'v', 'Velocidade', 'm/s', '10')],
                    isolar: {
                        Ec: ['{m} · {v}² ÷ 2', (x) => (x.m * x.v ** 2) / 2],
                        m: ['2 · {Ec} ÷ {v}²', (x) => (2 * x.Ec) / x.v ** 2],
                        v: ['√(2 · {Ec} ÷ {m})', (x) => Math.sqrt((2 * x.Ec) / x.m)],
                    },
                    notas: ['Dobrar a velocidade multiplica a energia cinética por 4'],
                },
                {
                    id: 'potencial',
                    nome: 'Energia potencial gravitacional: Ep = m · g · h',
                    formula: 'Ep = m · g · h',
                    variaveis: [v('Ep', 'Ep', 'Energia potencial', 'J', '100'), p('m', 'm', 'Massa', 'kg', '2'), p('g', 'g', 'Gravidade', 'm/s²', '10'), v('h', 'h', 'Altura', 'm', '5')],
                    isolar: {
                        Ep: ['{m} · {g} · {h}', (x) => x.m * x.g * x.h],
                        m: ['{Ep} ÷ ({g} · {h})', (x) => x.Ep / (x.g * x.h)],
                        h: ['{Ep} ÷ ({m} · {g})', (x) => x.Ep / (x.m * x.g)],
                    },
                    notas: ['Conservação da energia (sem atrito): Ec + Ep é sempre a mesma', 'Caindo de uma altura h: m · g · h = m · v² ÷ 2'],
                },
                {
                    id: 'elastica',
                    nome: 'Energia elástica: Ee = k · x² ÷ 2',
                    formula: 'Ee = k · x² ÷ 2',
                    variaveis: [p('Ee', 'Ee', 'Energia elástica', 'J', '1'), p('k', 'k', 'Constante da mola', 'N/m', '200'), p('x', 'x', 'Deformação da mola', 'm', '0,1')],
                    isolar: {
                        Ee: ['{k} · {x}² ÷ 2', (x) => (x.k * x.x ** 2) / 2],
                        k: ['2 · {Ee} ÷ {x}²', (x) => (2 * x.Ee) / x.x ** 2],
                        x: ['√(2 · {Ee} ÷ {k})', (x) => Math.sqrt((2 * x.Ee) / x.k)],
                    },
                    notas: ['Lei de Hooke: F = k · x', 'Deformação em metros: 10 cm = 0,1 m'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Força da mola (lei de Hooke): F = k · x = ${f(x.k)} · ${f(x.x)} = ${f(x.k * x.x)} N`);
                    },
                },
                {
                    id: 'trabalho',
                    nome: 'Trabalho: τ = F · d · cos θ',
                    formula: 'τ = F · d · cos θ',
                    variaveis: [v('tau', 'τ', 'Trabalho', 'J', '500'), p('F', 'F', 'Força', 'N', '50'), p('d', 'd', 'Deslocamento', 'm', '10'), v('th', 'θ', 'Ângulo entre a força e o deslocamento', '°', '0')],
                    isolar: {
                        tau: ['{F} · {d} · cos {th}°', (x) => x.F * x.d * Math.cos(rad(x.th))],
                        F: ['{tau} ÷ ({d} · cos {th}°)', (x) => x.tau / (x.d * Math.cos(rad(x.th)))],
                        d: ['{tau} ÷ ({F} · cos {th}°)', (x) => x.tau / (x.F * Math.cos(rad(x.th)))],
                    },
                    notas: ['Força no sentido do movimento: θ = 0° e cos 0° = 1, então τ = F · d', 'θ = 90°: a força não realiza trabalho; θ = 180°: trabalho negativo (freia)'],
                    validar(x, incognita) {
                        if (incognita !== 'tau' && Math.abs(Math.cos(rad(x.th))) < 1e-9) {
                            throw new ErroEntrada('Com θ = 90°, cos θ = 0 e o trabalho é sempre zero: não dá para descobrir a força nem o deslocamento.');
                        }
                    },
                },
                {
                    id: 'potencia',
                    nome: 'Potência: P = τ ÷ Δt',
                    formula: 'P = τ ÷ Δt',
                    variaveis: [v('P', 'P', 'Potência', 'W', '20'), v('tau', 'τ', 'Trabalho ou energia', 'J', '600'), p('dt', 'Δt', 'Tempo', 's', '30')],
                    isolar: {
                        P: ['{tau} ÷ {dt}', (x) => x.tau / x.dt],
                        tau: ['{P} · {dt}', (x) => x.P * x.dt],
                        dt: ['{tau} ÷ {P}', (x) => x.tau / x.P],
                    },
                    notas: ['Também vale P = F · v (força × velocidade)', '1 cv ≅ 735 W; 1 kW = 1.000 W'],
                },
                {
                    id: 'teorema',
                    nome: 'Teorema trabalho-energia: W = m · v² ÷ 2 − m · v₀² ÷ 2',
                    formula: 'W = m · v² ÷ 2 − m · v₀² ÷ 2',
                    variaveis: [v('W', 'W', 'Trabalho da força resultante', 'J', '84'), p('m', 'm', 'Massa', 'kg', '2'), p('v', 'v', 'Velocidade final', 'm/s', '10'), v('v0', 'v₀', 'Velocidade inicial', 'm/s', '4')],
                    isolar: {
                        W: ['{m} · {v}² ÷ 2 − {m} · {v0}² ÷ 2', (x) => (x.m * x.v ** 2) / 2 - (x.m * x.v0 ** 2) / 2],
                        v: ['√({v0}² + 2 · {W} ÷ {m})', (x) => Math.sqrt(x.v0 ** 2 + (2 * x.W) / x.m)],
                        v0: ['√({v}² − 2 · {W} ÷ {m})', (x) => Math.sqrt(x.v ** 2 - (2 * x.W) / x.m)],
                    },
                    notas: ['O trabalho da força resultante é a variação da energia cinética: W = ΔK'],
                },
                {
                    id: 'trabalho-elastica',
                    nome: 'Trabalho da força elástica: W = −k · (x₂² − x₁²) ÷ 2',
                    formula: 'W = −k · (x₂² − x₁²) ÷ 2',
                    variaveis: [v('W', 'W', 'Trabalho da mola', 'J', '−1'), p('k', 'k', 'Constante da mola', 'N/m', '200'), v('x1', 'x₁', 'Deformação inicial', 'm', '0'), v('x2', 'x₂', 'Deformação final', 'm', '0,1')],
                    isolar: {
                        W: ['−{k} · ({x2}² − {x1}²) ÷ 2', (x) => (-x.k * (x.x2 ** 2 - x.x1 ** 2)) / 2],
                        k: ['−2 · {W} ÷ ({x2}² − {x1}²)', (x) => (-2 * x.W) / (x.x2 ** 2 - x.x1 ** 2)],
                    },
                    notas: ['Esticando a mola, o trabalho da mola é negativo (ela puxa de volta)'],
                },
                {
                    id: 'mecanica',
                    nome: 'Energia mecânica: Eₘ = m · v² ÷ 2 + m · g · h',
                    formula: 'Eₘ = m · v² ÷ 2 + m · g · h',
                    variaveis: [v('Em', 'Eₘ', 'Energia mecânica', 'J', '200'), p('m', 'm', 'Massa', 'kg', '2'), v('v', 'v', 'Velocidade', 'm/s', '10'), p('g', 'g', 'Gravidade', 'm/s²', '10'), v('h', 'h', 'Altura', 'm', '5')],
                    isolar: {
                        Em: ['{m} · {v}² ÷ 2 + {m} · {g} · {h}', (x) => (x.m * x.v ** 2) / 2 + x.m * x.g * x.h],
                        v: ['√(2 · ({Em} − {m} · {g} · {h}) ÷ {m})', (x) => Math.sqrt((2 * (x.Em - x.m * x.g * x.h)) / x.m)],
                        h: ['({Em} − {m} · {v}² ÷ 2) ÷ ({m} · {g})', (x) => (x.Em - (x.m * x.v ** 2) / 2) / (x.m * x.g)],
                    },
                    notas: ['Sem atrito, Eₘ = K + U é a mesma em todos os pontos', 'Com atrito: W<sub>atrito</sub> = ΔEₘ (a energia mecânica diminui)'],
                },
            ],
        });
    }
}
