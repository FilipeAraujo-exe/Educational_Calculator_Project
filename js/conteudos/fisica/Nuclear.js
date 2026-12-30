/**
 * Física 5 · Física Moderna: núcleo atômico, radioatividade e cosmologia.
 *   R = R₀ · A^(1/3)      E(ligação) = Δm · 931,5 MeV/u      N = N₀ · e^(−λt)      T½ = ln 2 ÷ λ      A = λ · N      v = H₀ · d
 */
class Nuclear extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'nuclear',
            area: 'fisica',
            nivel: 3,
            nome: 'Física nuclear e cosmologia',
            descricao: 'Raio do núcleo, defeito de massa e energia de ligação, decaimento radioativo, meia-vida, atividade, energia de reações (fissão e fusão) e lei de Hubble.',
            dica: 'Massas em unidades de massa atômica (u): próton 1,007276 u; nêutron 1,008665 u. 1 u · c² = 931,5 MeV.',
            tipos: [
                {
                    id: 'raio',
                    nome: 'Raio do núcleo: R = R₀ · A^(1/3)',
                    formula: 'R = R₀ · A<sup>1/3</sup>, com R₀ ≅ 1,2 fm',
                    variaveis: [p('R', 'R', 'Raio do núcleo', 'fm', ''), p('A', 'A', 'Número de massa', '', '27')],
                    isolar: {
                        R: ['1,2 · ∛{A}', (x) => 1.2 * Math.cbrt(x.A)],
                        A: ['({R} ÷ 1,2)³', (x) => (x.R / 1.2) ** 3],
                    },
                    notas: ['1 fm (fentômetro) = 10⁻¹⁵ m', 'Todo núcleo tem quase a mesma densidade'],
                },
                {
                    id: 'ligacao',
                    nome: 'Energia de ligação: E = [Z · mₚ + (A − Z) · mₙ − m(núcleo)] · 931,5 MeV',
                    formula: 'E<sub>lig</sub> = [Z · mₚ + (A − Z) · mₙ − m<sub>núcleo</sub>] · 931,5 MeV/u',
                    variaveis: [v('E', 'E', 'Energia de ligação', 'MeV', ''), p('Z', 'Z', 'Prótons', '', '2'), p('A', 'A', 'Número de massa', '', '4'), p('mn', 'm(núcleo)', 'Massa do núcleo', 'u', '4,001506'), p('mp', 'mₚ', 'Massa do próton', 'u', '1,007276'), p('mneu', 'mₙ', 'Massa do nêutron', 'u', '1,008665')],
                    isolar: {
                        E: ['[{Z} · {mp} + ({A} − {Z}) · {mneu} − {mn}] · 931,5', (x) => (x.Z * x.mp + (x.A - x.Z) * x.mneu - x.mn) * 931.5],
                    },
                    notas: ['Exemplo: núcleo de hélio-4 (partícula alfa)', 'O núcleo pesa menos que as partes separadas: é o defeito de massa'],
                    extras({ x, resultado, f }) {
                        resultado
                            .passo(`Defeito de massa: Δm = ${f(x.E / 931.5)} u`)
                            .passo(`Energia por núcleon: ${f(x.E)} ÷ ${f(x.A)} = ${f(x.E / x.A)} MeV (o ferro-56 tem a maior, ≅ 8,8 MeV)`);
                    },
                },
                {
                    id: 'decaimento',
                    nome: 'Decaimento: N = N₀ · e^(−λ · t)',
                    formula: 'N = N₀ · e<sup>−λ · t</sup>',
                    variaveis: [p('N', 'N', 'Núcleos restantes', '', ''), p('N0', 'N₀', 'Núcleos no início', '', '1 × 10^20'), p('l', 'λ', 'Constante de decaimento', '1/s', '1 × 10^-3'), p('t', 't', 'Tempo', 's', '1000')],
                    isolar: {
                        N: ['{N0} · e<sup>−{l} · {t}</sup>', (x) => x.N0 * Math.exp(-x.l * x.t)],
                        t: ['ln({N0} ÷ {N}) ÷ {l}', (x) => Math.log(x.N0 / x.N) / x.l],
                        l: ['ln({N0} ÷ {N}) ÷ {t}', (x) => Math.log(x.N0 / x.N) / x.t],
                    },
                    notas: ['Decaimento α: sai um núcleo de hélio; β: sai um elétron (ou pósitron); γ: sai um fóton', 'Pela meia-vida: N = N₀ · (½)<sup>t ÷ T½</sup> (veja Meia-vida, em Química)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Sobrou ${f((x.N / x.N0) * 100)}%; meia-vida T½ = ln 2 ÷ λ = ${f(Math.LN2 / x.l)} s`);
                    },
                },
                {
                    id: 'meia-vida',
                    nome: 'Meia-vida: T½ = ln 2 ÷ λ',
                    formula: 'T<sub>½</sub> = ln 2 ÷ λ',
                    variaveis: [p('T', 'T½', 'Meia-vida', 's', ''), p('l', 'λ', 'Constante de decaimento', '1/s', '1 × 10^-3')],
                    isolar: {
                        T: ['ln 2 ÷ {l}', (x) => Math.LN2 / x.l],
                        l: ['ln 2 ÷ {T}', (x) => Math.LN2 / x.T],
                    },
                    notas: ['Vida média: τ = 1 ÷ λ'],
                },
                {
                    id: 'atividade',
                    nome: 'Atividade: A = λ · N',
                    formula: 'A = λ · N',
                    variaveis: [p('A', 'A', 'Atividade', 'Bq', ''), p('l', 'λ', 'Constante de decaimento', '1/s', '1 × 10^-3'), p('N', 'N', 'Núcleos presentes', '', '1 × 10^20')],
                    isolar: {
                        A: ['{l} · {N}', (x) => x.l * x.N],
                        N: ['{A} ÷ {l}', (x) => x.A / x.l],
                    },
                    notas: ['1 Bq (becquerel) = 1 decaimento por segundo; 1 Ci = 3,7 × 10¹⁰ Bq'],
                },
                {
                    id: 'reacao',
                    nome: 'Energia de reação: Q = (m(antes) − m(depois)) · 931,5 MeV',
                    formula: 'Q = (m<sub>antes</sub> − m<sub>depois</sub>) · 931,5 MeV/u',
                    variaveis: [v('Q', 'Q', 'Energia liberada', 'MeV', ''), p('ma', 'm(antes)', 'Massa total antes', 'u', '5,030151'), p('md', 'm(depois)', 'Massa total depois', 'u', '5,011269')],
                    isolar: {
                        Q: ['({ma} − {md}) · 931,5', (x) => (x.ma - x.md) * 931.5],
                    },
                    notas: ['Exemplo: fusão deutério + trítio → hélio + nêutron (≅ 17,6 MeV)', 'Q > 0: libera energia (fissão do urânio, fusão no Sol)', 'Q = Δm · c²'],
                    extras({ x, resultado }) {
                        resultado.passo(`Em joules: Q = ${CalculadoraDeFormulas.numero(x.Q * 1.602e-13)} J`);
                    },
                },
                {
                    id: 'hubble',
                    nome: 'Lei de Hubble: v = H₀ · d',
                    formula: 'v = H₀ · d',
                    variaveis: [p('vel', 'v', 'Velocidade de afastamento', 'km/s', ''), p('H', 'H₀', 'Constante de Hubble', 'km/s por Mpc', '70'), p('d', 'd', 'Distância da galáxia', 'Mpc', '100')],
                    isolar: {
                        vel: ['{H} · {d}', (x) => x.H * x.d],
                        d: ['{vel} ÷ {H}', (x) => x.vel / x.H],
                    },
                    notas: ['1 Mpc (megaparsec) ≅ 3,26 milhões de anos-luz', 'Idade aproximada do universo: 1 ÷ H₀ ≅ 14 bilhões de anos', 'Partículas: quarks (u, d, s, c, b, t), léptons (e, μ, τ e neutrinos) e bósons (fóton, W, Z, glúon, Higgs)'],
                },
            ],
        });
    }
}
