/**
 * Física 3 · Eletricidade e Magnetismo: indutância e circuitos RL, LC e RLC.
 *   L = μ₀ · n² · A · ℓ      E = L · i² ÷ 2      u = B² ÷ (2μ₀)      ε = M · Δi ÷ Δt      i = (ε ÷ R)(1 − e^(−t·R/L))
 *   ω = 1 ÷ √(LC)      X(L) = ωL      X(C) = 1 ÷ (ωC)      Z = √(R² + (X(L) − X(C))²)      cos φ = R ÷ Z      P = I(rms)² · R
 */
class Indutancia extends CalculadoraDeFormulas {
    constructor() {
        const p = CalculadoraDeFormulas.positiva;
        const mi0 = 4 * Math.PI * 1e-7;
        const MI = '4π × 10<sup>−7</sup>';
        super({
            id: 'indutancia',
            area: 'fisica',
            nivel: 3,
            nome: 'Indutância e circuitos RL, LC e RLC',
            descricao: 'Indutância do solenoide, energia no indutor, indução mútua, circuito RL, oscilação LC, reatâncias, impedância, ressonância e potência em corrente alternada.',
            dica: 'Indutância em henry (H): 1 mH = 0,001 H. Em corrente alternada, ω = 2π · f (rede elétrica do Brasil: f = 60 Hz).',
            tipos: [
                {
                    id: 'solenoide',
                    nome: 'Indutância do solenoide: L = μ₀ · N² · A ÷ ℓ',
                    formula: `L = μ₀ · N² · A ÷ ℓ, com μ₀ = ${MI} T·m/A`,
                    variaveis: [p('L', 'L', 'Indutância', 'H', ''), p('N', 'N', 'Número de voltas', '', '1000'), p('A', 'A', 'Área da seção', 'm²', '0,001'), p('l', 'ℓ', 'Comprimento do solenoide', 'm', '0,2')],
                    isolar: {
                        L: [`${MI} · {N}² · {A} ÷ {l}`, (x) => (mi0 * x.N ** 2 * x.A) / x.l],
                        N: [`√({L} · {l} ÷ (${MI} · {A}))`, (x) => Math.sqrt((x.L * x.l) / (mi0 * x.A))],
                    },
                    notas: ['Definição: L = N · Φ ÷ i', 'Com n = N ÷ ℓ (voltas por metro): L = μ₀ · n² · A · ℓ'],
                },
                {
                    id: 'energia',
                    nome: 'Energia no indutor: E = L · i² ÷ 2',
                    formula: 'E = L · i² ÷ 2',
                    variaveis: [p('E', 'E', 'Energia armazenada', 'J', ''), p('L', 'L', 'Indutância', 'H', '0,5'), p('i', 'i', 'Corrente', 'A', '4')],
                    isolar: {
                        E: ['{L} · {i}² ÷ 2', (x) => (x.L * x.i ** 2) / 2],
                        i: ['√(2 · {E} ÷ {L})', (x) => Math.sqrt((2 * x.E) / x.L)],
                        L: ['2 · {E} ÷ {i}²', (x) => (2 * x.E) / x.i ** 2],
                    },
                    notas: [`Densidade de energia magnética: u = B² ÷ (2μ₀)`],
                },
                {
                    id: 'densidade',
                    nome: 'Densidade de energia magnética: u = B² ÷ (2μ₀)',
                    formula: `u = B² ÷ (2μ₀), com μ₀ = ${MI} T·m/A`,
                    variaveis: [p('u', 'u', 'Energia por volume', 'J/m³', ''), p('B', 'B', 'Campo magnético', 'T', '1')],
                    isolar: {
                        u: [`{B}² ÷ (2 · ${MI})`, (x) => x.B ** 2 / (2 * mi0)],
                        B: [`√(2 · ${MI} · {u})`, (x) => Math.sqrt(2 * mi0 * x.u)],
                    },
                },
                {
                    id: 'mutua',
                    nome: 'Indução mútua: ε₂ = M · Δi₁ ÷ Δt',
                    formula: 'ε₂ = M · Δi₁ ÷ Δt',
                    variaveis: [p('e', 'ε₂', 'Fem induzida na bobina 2', 'V', ''), p('M', 'M', 'Indutância mútua', 'H', '0,02'), p('di', 'Δi₁', 'Variação da corrente na bobina 1', 'A', '5'), p('dt', 'Δt', 'Tempo', 's', '0,01')],
                    isolar: {
                        e: ['{M} · {di} ÷ {dt}', (x) => (x.M * x.di) / x.dt],
                        M: ['{e} · {dt} ÷ {di}', (x) => (x.e * x.dt) / x.di],
                    },
                    notas: ['É o princípio do transformador e do carregador sem fio', 'Autoindução: ε = L · Δi ÷ Δt'],
                },
                {
                    id: 'rl',
                    nome: 'Circuito RL: i = (ε ÷ R) · (1 − e^(−t ÷ τ)), τ = L ÷ R',
                    formula: 'i = (ε ÷ R) · (1 − e<sup>−t·R ÷ L</sup>)',
                    variaveis: [p('i', 'i', 'Corrente', 'A', ''), p('e', 'ε', 'Força eletromotriz', 'V', '12'), p('R', 'R', 'Resistência', 'Ω', '6'), p('t', 't', 'Tempo', 's', '0,05'), p('L', 'L', 'Indutância', 'H', '0,3')],
                    isolar: {
                        i: ['({e} ÷ {R}) · (1 − e<sup>−{t} · {R} ÷ {L}</sup>)', (x) => (x.e / x.R) * (1 - Math.exp((-x.t * x.R) / x.L))],
                    },
                    notas: ['Desligando: i = i₀ · e<sup>−t·R ÷ L</sup>', 'O indutor “segura” a variação da corrente'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Constante de tempo τ = L ÷ R = ${f(x.L / x.R)} s; corrente final ε ÷ R = ${f(x.e / x.R)} A`);
                    },
                },
                {
                    id: 'lc',
                    nome: 'Oscilação LC e ressonância: ω = 1 ÷ √(L · C)',
                    formula: 'ω = 1 ÷ √(L · C); f = ω ÷ 2π',
                    variaveis: [p('w', 'ω', 'Frequência angular de ressonância', 'rad/s', ''), p('L', 'L', 'Indutância', 'H', '0,01'), p('C', 'C', 'Capacitância', 'F', '1 × 10^-6')],
                    isolar: {
                        w: ['1 ÷ √({L} · {C})', (x) => 1 / Math.sqrt(x.L * x.C)],
                        C: ['1 ÷ ({w}² · {L})', (x) => 1 / (x.w ** 2 * x.L)],
                        L: ['1 ÷ ({w}² · {C})', (x) => 1 / (x.w ** 2 * x.C)],
                    },
                    notas: ['A carga oscila: q = q<sub>m</sub> · cos(ω · t + φ), como uma mola', 'No RLC em série, na ressonância X(L) = X(C) e a corrente é máxima', 'É assim que o rádio sintoniza uma estação', 'RLC amortecido: ω′ = √(ω² − (R ÷ 2L)²)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Frequência: f = ω ÷ 2π = ${f(x.w / (2 * Math.PI))} Hz`);
                    },
                },
                {
                    id: 'reatancia',
                    nome: 'Reatâncias: X(L) = ω · L e X(C) = 1 ÷ (ω · C)',
                    formula: 'X<sub>L</sub> = 2π · f · L; X<sub>C</sub> = 1 ÷ (2π · f · C)',
                    variaveis: [p('XL', 'X(L)', 'Reatância indutiva', 'Ω', ''), p('fr', 'f', 'Frequência', 'Hz', '60'), p('L', 'L', 'Indutância', 'H', '0,1'), p('C', 'C', 'Capacitância', 'F', '50 × 10^-6')],
                    isolar: {
                        XL: ['2π · {fr} · {L}', (x) => 2 * Math.PI * x.fr * x.L],
                    },
                    notas: ['Frequência maior: indutor “trava” mais, capacitor deixa passar mais'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Reatância capacitiva: X(C) = 1 ÷ (2π · f · C) = ${f(1 / (2 * Math.PI * x.fr * x.C))} Ω`);
                    },
                },
                {
                    id: 'impedancia',
                    nome: 'Impedância RLC: Z = √(R² + (X(L) − X(C))²)',
                    formula: 'Z = √(R² + (X<sub>L</sub> − X<sub>C</sub>)²); I = U ÷ Z',
                    variaveis: [p('Z', 'Z', 'Impedância', 'Ω', ''), p('R', 'R', 'Resistência', 'Ω', '30'), p('XL', 'X(L)', 'Reatância indutiva', 'Ω', '80'), p('XC', 'X(C)', 'Reatância capacitiva', 'Ω', '40')],
                    isolar: {
                        Z: ['√({R}² + ({XL} − {XC})²)', (x) => Math.sqrt(x.R ** 2 + (x.XL - x.XC) ** 2)],
                    },
                    notas: ['Fator de potência: cos φ = R ÷ Z', 'tg φ = (X(L) − X(C)) ÷ R'],
                    extras({ x, resultado, f }) {
                        const cos = x.R / x.Z;
                        resultado.passo(`Fator de potência: cos φ = R ÷ Z = ${f(cos)}; ângulo de fase φ ≅ ${f((Math.atan2(x.XL - x.XC, x.R) * 180) / Math.PI)}°`);
                    },
                },
                {
                    id: 'potencia',
                    nome: 'Potência média em CA: P = I(rms)² · R',
                    formula: 'P<sub>méd</sub> = I<sub>rms</sub>² · R = U<sub>rms</sub> · I<sub>rms</sub> · cos φ',
                    variaveis: [p('P', 'P', 'Potência média', 'W', ''), p('I', 'I(rms)', 'Corrente eficaz', 'A', '2'), p('R', 'R', 'Resistência', 'Ω', '30')],
                    isolar: {
                        P: ['{I}² · {R}', (x) => x.I ** 2 * x.R],
                        I: ['√({P} ÷ {R})', (x) => Math.sqrt(x.P / x.R)],
                    },
                    notas: ['Valor eficaz: I(rms) = I(máx) ÷ √2 (a tomada de 127 V tem pico de ≅ 180 V)', 'Só o resistor gasta energia; indutor e capacitor devolvem'],
                },
            ],
        });
    }
}
