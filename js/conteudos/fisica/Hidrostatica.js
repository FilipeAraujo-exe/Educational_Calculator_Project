/**
 * Física 1 · Mecânica: hidrostática.
 *   p = F ÷ A      d = m ÷ V      p = p₀ + d · g · h (Stevin)      E = d · V · g (Arquimedes)
 */
class Hidrostatica extends CalculadoraDeFormulas {
    constructor() {
        const v = CalculadoraDeFormulas.variavel;
        const p = CalculadoraDeFormulas.positiva;
        super({
            id: 'hidrostatica',
            area: 'fisica',
            nivel: 1,
            nome: 'Pressão, densidade e empuxo',
            descricao: 'Pressão (p = F ÷ A), densidade (d = m ÷ V), pressão no fundo de um líquido (Stevin) e empuxo (Arquimedes).',
            dica: 'Use o Sistema Internacional: N, m², kg/m³ e pascal (Pa). Água: d = 1.000 kg/m³ = 1 g/cm³; 1 atm ≅ 100.000 Pa.',
            tipos: [
                {
                    id: 'pressao',
                    nome: 'Pressão: p = F ÷ A',
                    formula: 'p = F ÷ A',
                    variaveis: [p('pr', 'p', 'Pressão', 'Pa', '400'), p('F', 'F', 'Força', 'N', '200'), p('A', 'A', 'Área', 'm²', '0,5')],
                    isolar: {
                        pr: ['{F} ÷ {A}', (x) => x.F / x.A],
                        F: ['{pr} · {A}', (x) => x.pr * x.A],
                        A: ['{F} ÷ {pr}', (x) => x.F / x.pr],
                    },
                    notas: ['1 Pa = 1 N/m²', 'Mesma força em área menor: pressão maior (faca afiada, salto fino)'],
                },
                {
                    id: 'densidade',
                    nome: 'Densidade: d = m ÷ V',
                    formula: 'd = m ÷ V',
                    variaveis: [p('d', 'd', 'Densidade', 'g/cm³', '0,8'), p('m', 'm', 'Massa', 'g', '200'), p('V', 'V', 'Volume', 'cm³', '250')],
                    isolar: {
                        d: ['{m} ÷ {V}', (x) => x.m / x.V],
                        m: ['{d} · {V}', (x) => x.d * x.V],
                        V: ['{m} ÷ {d}', (x) => x.m / x.d],
                    },
                    notas: ['1 g/cm³ = 1.000 kg/m³', 'Densidade menor que a da água (1 g/cm³): o objeto boia'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`Em kg/m³: ${f(x.d)} × 1.000 = ${f(x.d * 1000)} kg/m³. Na água, ${x.d < 1 ? 'boia' : x.d > 1 ? 'afunda' : 'fica em equilíbrio'} (água: 1 g/cm³).`);
                    },
                },
                {
                    id: 'stevin',
                    nome: 'Stevin: p = p₀ + d · g · h',
                    formula: 'p = p₀ + d · g · h',
                    variaveis: [
                        p('pr', 'p', 'Pressão no ponto', 'Pa', '200000'),
                        v('p0', 'p₀', 'Pressão na superfície', 'Pa', '100000'),
                        p('d', 'd', 'Densidade do líquido', 'kg/m³', '1000'),
                        p('g', 'g', 'Gravidade', 'm/s²', '10'),
                        p('h', 'h', 'Profundidade', 'm', '10'),
                    ],
                    isolar: {
                        pr: ['{p0} + {d} · {g} · {h}', (x) => x.p0 + x.d * x.g * x.h],
                        h: ['({pr} − {p0}) ÷ ({d} · {g})', (x) => (x.pr - x.p0) / (x.d * x.g)],
                        p0: ['{pr} − {d} · {g} · {h}', (x) => x.pr - x.d * x.g * x.h],
                        d: ['({pr} − {p0}) ÷ ({g} · {h})', (x) => (x.pr - x.p0) / (x.g * x.h)],
                    },
                    notas: ['Na água, a cada 10 m de profundidade a pressão aumenta cerca de 1 atm', 'Para só a pressão do líquido, use p₀ = 0'],
                },
                {
                    id: 'empuxo',
                    nome: 'Empuxo: E = d · V · g',
                    formula: 'E = d · V · g',
                    variaveis: [
                        p('E', 'E', 'Empuxo', 'N', '20'),
                        p('d', 'd', 'Densidade do líquido', 'kg/m³', '1000'),
                        p('V', 'V', 'Volume submerso', 'm³', '0,002'),
                        p('g', 'g', 'Gravidade', 'm/s²', '10'),
                    ],
                    isolar: {
                        E: ['{d} · {V} · {g}', (x) => x.d * x.V * x.g],
                        V: ['{E} ÷ ({d} · {g})', (x) => x.E / (x.d * x.g)],
                        d: ['{E} ÷ ({V} · {g})', (x) => x.E / (x.V * x.g)],
                    },
                    notas: ['O empuxo é igual ao peso do líquido deslocado (Arquimedes)', '1 L = 0,001 m³'],
                },
                {
                    id: 'pascal',
                    nome: 'Prensa hidráulica (Pascal): F₁ ÷ A₁ = F₂ ÷ A₂',
                    formula: 'F₁ ÷ A₁ = F₂ ÷ A₂',
                    variaveis: [p('F2', 'F₂', 'Força no pistão grande', 'N', '5000'), p('F1', 'F₁', 'Força no pistão pequeno', 'N', '100'), p('A1', 'A₁', 'Área do pistão pequeno', 'm²', '0,01'), p('A2', 'A₂', 'Área do pistão grande', 'm²', '0,5')],
                    isolar: {
                        F2: ['{F1} · {A2} ÷ {A1}', (x) => (x.F1 * x.A2) / x.A1],
                        F1: ['{F2} · {A1} ÷ {A2}', (x) => (x.F2 * x.A1) / x.A2],
                        A2: ['{F2} · {A1} ÷ {F1}', (x) => (x.F2 * x.A1) / x.F1],
                        A1: ['{F1} · {A2} ÷ {F2}', (x) => (x.F1 * x.A2) / x.F2],
                    },
                    notas: ['A pressão aplicada num líquido se transmite igual para todo ele (elevador de carro, freio)'],
                    extras({ x, resultado, f }) {
                        resultado.passo(`A força foi multiplicada por A₂ ÷ A₁ = ${f(x.A2 / x.A1)} vezes.`, null);
                    },
                },
                {
                    id: 'tensao-superficial',
                    nome: 'Tensão superficial: γ = F ÷ L',
                    formula: 'γ = F ÷ L',
                    variaveis: [p('gama', 'γ', 'Tensão superficial', 'N/m', '0,073'), p('F', 'F', 'Força', 'N', '0,0146'), p('L', 'L', 'Comprimento da borda', 'm', '0,2')],
                    isolar: {
                        gama: ['{F} ÷ {L}', (x) => x.F / x.L],
                        F: ['{gama} · {L}', (x) => x.gama * x.L],
                        L: ['{F} ÷ {gama}', (x) => x.F / x.gama],
                    },
                    notas: ['Água a 20 °C: γ ≅ 0,073 N/m (por isso insetos andam sobre a água)'],
                },
            ],
        });
    }
}
