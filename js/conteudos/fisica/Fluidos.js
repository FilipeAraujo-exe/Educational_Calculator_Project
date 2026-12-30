/**
 * Física 1 · Mecânica: fluidos em movimento.
 *   Q = A · v      A₁ · v₁ = A₂ · v₂      p₁ + ρ · v₁² ÷ 2 + ρ · g · y₁ = p₂ + ρ · v₂² ÷ 2 + ρ · g · y₂
 *   v = √(2 · g · h)      Q = π · R⁴ · Δp ÷ (8 · η · L)      Re = ρ · v · D ÷ η
 */
class Fluidos extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'fluidos-dinamica',
            area: 'fisica',
            nivel: 1,
            nome: 'Fluidos em movimento (vazão e Bernoulli)',
            descricao: 'Vazão, equação da continuidade, equação de Bernoulli, velocidade de escoamento (Torricelli), lei de Poiseuille e número de Reynolds.',
            dica: 'Use o Sistema Internacional: m², m/s, Pa, kg/m³. Vazão em m³/s (1 L/s = 0,001 m³/s).',
            tipos: [
                {
                    id: 'vazao',
                    nome: 'Vazão: Q = A · v',
                    formula: 'Q = A · v',
                    variaveis: [p('Q', 'Q', 'Vazão', 'm³/s', '0,002'), p('A', 'A', 'Área do cano', 'm²', '0,001'), p('v', 'v', 'Velocidade', 'm/s', '2')],
                    isolar: {
                        Q: ['{A} · {v}', (x) => x.A * x.v],
                        v: ['{Q} ÷ {A}', (x) => x.Q / x.A],
                        A: ['{Q} ÷ {v}', (x) => x.Q / x.v],
                    },
                    notas: ['Também vale Q = volume ÷ tempo'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em litros por segundo: ${f(x.Q * 1000)} L/s`);
                    },
                },
                {
                    id: 'continuidade',
                    nome: 'Continuidade: A₁ · v₁ = A₂ · v₂',
                    formula: 'A₁ · v₁ = A₂ · v₂',
                    variaveis: [p('v2', 'v₂', 'Velocidade no trecho 2', 'm/s', '8'), p('A1', 'A₁', 'Área do trecho 1', 'm²', '0,004'), p('v1', 'v₁', 'Velocidade no trecho 1', 'm/s', '2'), p('A2', 'A₂', 'Área do trecho 2', 'm²', '0,001')],
                    isolar: {
                        v2: ['{A1} · {v1} ÷ {A2}', (x) => (x.A1 * x.v1) / x.A2],
                        A2: ['{A1} · {v1} ÷ {v2}', (x) => (x.A1 * x.v1) / x.v2],
                        v1: ['{A2} · {v2} ÷ {A1}', (x) => (x.A2 * x.v2) / x.A1],
                    },
                    notas: ['Cano mais fino: água mais rápida (dedo na mangueira)'],
                },
                {
                    id: 'bernoulli',
                    nome: 'Bernoulli: p₁ + ρ · v₁² ÷ 2 + ρ · g · y₁ = p₂ + ρ · v₂² ÷ 2 + ρ · g · y₂',
                    formula: 'p₁ + ρ · v₁² ÷ 2 + ρ · g · y₁ = p₂ + ρ · v₂² ÷ 2 + ρ · g · y₂',
                    variaveis: [
                        v('p2', 'p₂', 'Pressão no ponto 2', 'Pa', ''),
                        p('p1', 'p₁', 'Pressão no ponto 1', 'Pa', '200000'),
                        p('rho', 'ρ', 'Densidade do fluido', 'kg/m³', '1000'),
                        v('v1', 'v₁', 'Velocidade no ponto 1', 'm/s', '2'),
                        v('v2', 'v₂', 'Velocidade no ponto 2', 'm/s', '8'),
                        p('g', 'g', 'Gravidade', 'm/s²', '10'),
                        v('y1', 'y₁', 'Altura do ponto 1', 'm', '0'),
                        v('y2', 'y₂', 'Altura do ponto 2', 'm', '1'),
                    ],
                    isolar: {
                        p2: ['{p1} + {rho} · ({v1}² − {v2}²) ÷ 2 + {rho} · {g} · ({y1} − {y2})', (x) => x.p1 + (x.rho * (x.v1 ** 2 - x.v2 ** 2)) / 2 + x.rho * x.g * (x.y1 - x.y2)],
                        v2: ['√({v1}² + 2 · ({p1} − {p2}) ÷ {rho} + 2 · {g} · ({y1} − {y2}))', (x) => Math.sqrt(x.v1 ** 2 + (2 * (x.p1 - x.p2)) / x.rho + 2 * x.g * (x.y1 - x.y2))],
                    },
                    notas: ['Onde o fluido anda mais rápido, a pressão é menor (asa de avião)'],
                },
                {
                    id: 'torricelli',
                    nome: 'Escoamento por um furo (Torricelli): v = √(2 · g · h)',
                    formula: 'v = √(2 · g · h)',
                    variaveis: [p('v', 'v', 'Velocidade de saída', 'm/s', ''), p('g', 'g', 'Gravidade', 'm/s²', '10'), p('h', 'h', 'Altura do líquido acima do furo', 'm', '5')],
                    isolar: {
                        v: ['√(2 · {g} · {h})', (x) => Math.sqrt(2 * x.g * x.h)],
                        h: ['{v}² ÷ (2 · {g})', (x) => x.v ** 2 / (2 * x.g)],
                    },
                    notas: ['É a mesma velocidade de um corpo caindo da altura h'],
                },
                {
                    id: 'poiseuille',
                    nome: 'Lei de Poiseuille: Q = π · R⁴ · Δp ÷ (8 · η · L)',
                    formula: 'Q = π · R⁴ · Δp ÷ (8 · η · L)',
                    variaveis: [p('Q', 'Q', 'Vazão', 'm³/s', ''), p('R', 'R', 'Raio do tubo', 'm', '0,002'), p('dp', 'Δp', 'Diferença de pressão', 'Pa', '1000'), p('eta', 'η', 'Viscosidade', 'Pa·s', '0,001'), p('L', 'L', 'Comprimento do tubo', 'm', '1')],
                    isolar: {
                        Q: ['π · {R}⁴ · {dp} ÷ (8 · {eta} · {L})'.replace('⁴', '<sup>4</sup>'), (x) => (Math.PI * x.R ** 4 * x.dp) / (8 * x.eta * x.L)],
                        dp: ['8 · {eta} · {L} · {Q} ÷ (π · {R}<sup>4</sup>)', (x) => (8 * x.eta * x.L * x.Q) / (Math.PI * x.R ** 4)],
                    },
                    notas: ['Água: η ≅ 0,001 Pa·s; sangue ≅ 0,004 Pa·s', 'Raio 2 vezes menor: vazão 16 vezes menor (artéria entupida)', 'Viscosidade: F = η · A · Δv ÷ Δy'],
                },
                {
                    id: 'reynolds',
                    nome: 'Número de Reynolds: Re = ρ · v · D ÷ η',
                    formula: 'Re = ρ · v · D ÷ η',
                    variaveis: [p('Re', 'Re', 'Número de Reynolds', '', ''), p('rho', 'ρ', 'Densidade', 'kg/m³', '1000'), p('v', 'v', 'Velocidade', 'm/s', '0,5'), p('D', 'D', 'Diâmetro do tubo', 'm', '0,02'), p('eta', 'η', 'Viscosidade', 'Pa·s', '0,001')],
                    isolar: {
                        Re: ['{rho} · {v} · {D} ÷ {eta}', (x) => (x.rho * x.v * x.D) / x.eta],
                        v: ['{Re} · {eta} ÷ ({rho} · {D})', (x) => (x.Re * x.eta) / (x.rho * x.D)],
                    },
                    notas: ['Re < 2.000: escoamento laminar (em camadas); Re > 3.000: turbulento'],
                    extras({ x, resultado }) {
                        resultado.passo(`Escoamento ${x.Re < 2000 ? 'laminar (em camadas, suave)' : x.Re > 3000 ? 'turbulento (com redemoinhos)' : 'de transição (entre laminar e turbulento)'}.`, null);
                    },
                },
            ],
        });
    }
}
