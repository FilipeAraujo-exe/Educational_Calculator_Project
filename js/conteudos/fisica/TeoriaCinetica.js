/**
 * Física 2 · Termologia: teoria cinética dos gases.
 *   v_rms = √(3 · R · T ÷ M)      K = 3 · k · T ÷ 2      p = N · m · v² ÷ (3V)      λ = 1 ÷ (√2 · π · d² · N/V)
 */
class TeoriaCinetica extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'teoria-cinetica',
            area: 'fisica',
            nivel: 2,
            nome: 'Teoria cinética dos gases',
            descricao: 'Velocidade quadrática média das moléculas, energia cinética média, pressão pelo movimento das moléculas e livre caminho médio.',
            dica: 'A massa molar entra em kg/mol (oxigênio O₂: 0,032 kg/mol). Temperatura em kelvin.',
            tipos: [
                {
                    id: 'vrms',
                    nome: 'Velocidade quadrática média: v = √(3 · R · T ÷ M)',
                    formula: 'v<sub>rms</sub> = √(3 · R · T ÷ M)',
                    variaveis: [p('v', 'v(rms)', 'Velocidade quadrática média', 'm/s', ''), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('T', 'T', 'Temperatura', 'K', '300'), p('M', 'M', 'Massa molar', 'kg/mol', '0,032')],
                    isolar: {
                        v: ['√(3 · {R} · {T} ÷ {M})', (x) => Math.sqrt((3 * x.R * x.T) / x.M)],
                        T: ['{v}² · {M} ÷ (3 · {R})', (x) => (x.v ** 2 * x.M) / (3 * x.R)],
                        M: ['3 · {R} · {T} ÷ {v}²', (x) => (3 * x.R * x.T) / x.v ** 2],
                    },
                    notas: ['Também vale v = √(3 · k · T ÷ m), com m a massa de uma molécula', 'Moléculas mais leves andam mais rápido'],
                },
                {
                    id: 'energia',
                    nome: 'Energia cinética média: K = 3 · k · T ÷ 2',
                    formula: 'K<sub>méd</sub> = 3 · k · T ÷ 2',
                    variaveis: [p('K', 'K', 'Energia cinética média de uma molécula', 'J', ''), p('k', 'k', 'Constante de Boltzmann', 'J/K', '1,38 × 10^-23'), p('T', 'T', 'Temperatura', 'K', '300')],
                    isolar: {
                        K: ['3 · {k} · {T} ÷ 2', (x) => (3 * x.k * x.T) / 2],
                        T: ['2 · {K} ÷ (3 · {k})', (x) => (2 * x.K) / (3 * x.k)],
                    },
                    notas: ['k = R ÷ N<sub>A</sub> = 1,38 × 10⁻²³ J/K', 'Equipartição: k · T ÷ 2 por grau de liberdade', 'cᵥ = 3R/2 (monoatômico); 5R/2 (diatômico)'],
                },
                {
                    id: 'pressao',
                    nome: 'Pressão do gás: p = N · m · v² ÷ (3V)',
                    formula: 'p = N · m · v<sub>rms</sub>² ÷ (3V)',
                    variaveis: [p('pr', 'p', 'Pressão', 'Pa', ''), p('N', 'N', 'Número de moléculas', '', '2,5 × 10^25'), p('m', 'm', 'Massa de uma molécula', 'kg', '5,3 × 10^-26'), p('v', 'v', 'Velocidade quadrática média', 'm/s', '483'), p('V', 'V', 'Volume', 'm³', '1')],
                    isolar: {
                        pr: ['{N} · {m} · {v}² ÷ (3 · {V})', (x) => (x.N * x.m * x.v ** 2) / (3 * x.V)],
                        v: ['√(3 · {pr} · {V} ÷ ({N} · {m}))', (x) => Math.sqrt((3 * x.pr * x.V) / (x.N * x.m))],
                    },
                    notas: ['A pressão vem das batidas das moléculas nas paredes'],
                },
                {
                    id: 'livre',
                    nome: 'Livre caminho médio: λ = 1 ÷ (√2 · π · d² · N/V)',
                    formula: 'λ = 1 ÷ (√2 · π · d² · N/V)',
                    variaveis: [p('l', 'λ', 'Livre caminho médio', 'm', ''), p('d', 'd', 'Diâmetro da molécula', 'm', '3 × 10^-10'), p('nv', 'N/V', 'Moléculas por m³', '1/m³', '2,5 × 10^25')],
                    isolar: {
                        l: ['1 ÷ (√2 · π · {d}² · {nv})', (x) => 1 / (Math.SQRT2 * Math.PI * x.d ** 2 * x.nv)],
                        d: ['√(1 ÷ (√2 · π · {l} · {nv}))', (x) => Math.sqrt(1 / (Math.SQRT2 * Math.PI * x.l * x.nv))],
                    },
                    notas: ['Distância média que uma molécula anda entre duas batidas'],
                },
                {
                    id: 'vrms-molecula',
                    nome: 'Pela massa da molécula: v = √(3 · k · T ÷ m)',
                    formula: 'v<sub>rms</sub> = √(3 · k · T ÷ m)',
                    variaveis: [p('v', 'v(rms)', 'Velocidade quadrática média', 'm/s', ''), p('k', 'k', 'Constante de Boltzmann', 'J/K', '1,38 × 10^-23'), p('T', 'T', 'Temperatura', 'K', '300'), p('m', 'm', 'Massa de uma molécula', 'kg', '5,31 × 10^-26')],
                    isolar: {
                        v: ['√(3 · {k} · {T} ÷ {m})', (x) => Math.sqrt((3 * x.k * x.T) / x.m)],
                        T: ['{v}² · {m} ÷ (3 · {k})', (x) => (x.v ** 2 * x.m) / (3 * x.k)],
                        m: ['3 · {k} · {T} ÷ {v}²', (x) => (3 * x.k * x.T) / x.v ** 2],
                    },
                    notas: ['Massa de uma molécula = massa molar ÷ 6,02 × 10²³', 'Exemplo: O₂ (5,31 × 10⁻²⁶ kg)'],
                },
                {
                    id: 'maxwell',
                    nome: 'Maxwell-Boltzmann: velocidades típicas',
                    formula: 'v<sub>p</sub> = √(2RT ÷ M); v<sub>méd</sub> = √(8RT ÷ πM); v<sub>rms</sub> = √(3RT ÷ M)',
                    variaveis: [p('vp', 'v(p)', 'Velocidade mais provável', 'm/s', ''), p('R', 'R', 'Constante dos gases', 'J/(mol·K)', '8,31'), p('T', 'T', 'Temperatura', 'K', '300'), p('M', 'M', 'Massa molar', 'kg/mol', '0,032')],
                    isolar: {
                        vp: ['√(2 · {R} · {T} ÷ {M})', (x) => Math.sqrt((2 * x.R * x.T) / x.M)],
                    },
                    notas: ['A distribuição de Maxwell mostra quantas moléculas têm cada velocidade', 'Sempre vale v<sub>p</sub> < v<sub>méd</sub> < v<sub>rms</sub>', 'Esquentando, a curva fica mais larga e vai para a direita'],
                    extras({ x, resultado, f }) {
                        resultado
                            .passo(`Velocidade média: v<sub>méd</sub> = √(8RT ÷ πM) = ${f(Math.sqrt((8 * x.R * x.T) / (Math.PI * x.M)))} m/s`)
                            .passo(`Velocidade quadrática média: v<sub>rms</sub> = √(3RT ÷ M) = ${f(Math.sqrt((3 * x.R * x.T) / x.M))} m/s`);
                    },
                },
            ],
        });
    }
}
